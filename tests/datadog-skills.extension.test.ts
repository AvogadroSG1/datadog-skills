import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import datadogSkillsExtension, {
	classifyRelativePath,
	classifyTarget,
	detectHarness,
	type ExtensionAPILike,
	type ExtensionContextLike,
	extractBashReadTargets,
	extractBashReadTargetsWithCwd,
	getSelfBundleRoot,
	isDatadogWorkspace,
	pathLooksLikeDatadog,
	resolveBundleRoot,
	stripReadSelectors,
	toolCallTouchesDatadog,
} from "../extensions/datadog-skills.ts";

interface MockHost {
	api: ExtensionAPILike;
	handlers: Map<string, Array<(event: unknown, ctx: ExtensionContextLike) => unknown>>;
	labelsCalled: unknown[][];
	sentMessages: Array<{ message: unknown; options: unknown }>;
	emit: (eventName: string, event: unknown, ctx: ExtensionContextLike) => Promise<unknown[]>;
}

function createMockHost(kind: "omp" | "pi"): MockHost {
	const handlers = new Map<string, Array<(event: unknown, ctx: ExtensionContextLike) => unknown>>();
	const labelsCalled: unknown[][] = [];
	const sentMessages: Array<{ message: unknown; options: unknown }> = [];

	const api: ExtensionAPILike = {
		...(kind === "omp"
			? {
					zod: {},
					setLabel: (label: unknown) => {
						labelsCalled.push([label]);
					},
				}
			: {
					setLabel: (entryId: unknown, label: unknown) => {
						labelsCalled.push([entryId, label]);
					},
				}),
		sendMessage: (message, options) => {
			sentMessages.push({ message, options });
		},
		on: ((event: string, handler: (event: unknown, ctx: ExtensionContextLike) => unknown) => {
			const list = handlers.get(event) ?? [];
			list.push(handler);
			handlers.set(event, list);
		}) as ExtensionAPILike["on"],
	};

	return {
		api,
		handlers,
		labelsCalled,
		sentMessages,
		async emit(eventName: string, event: unknown, ctx: ExtensionContextLike): Promise<unknown[]> {
			const list = handlers.get(eventName) ?? [];
			const results: unknown[] = [];
			for (const fn of list) {
				results.push(await fn(event, ctx));
			}
			return results;
		},
	};
}

describe("datadog-skills extension helpers", () => {
	test("detectHarness distinguishes OMP from Pi", () => {
		expect(detectHarness(createMockHost("omp").api)).toBe("omp");
		expect(detectHarness(createMockHost("pi").api)).toBe("pi");
	});

	test("getSelfBundleRoot resolves repository root", () => {
		const prevRoot = process.env.DATADOG_SKILLS_ROOT;
		delete process.env.DATADOG_SKILLS_ROOT;
		try {
			const expectedRoot = path.resolve(import.meta.dir, "..");
			expect(getSelfBundleRoot()).toBe(expectedRoot);
			expect(resolveBundleRoot(os.tmpdir())).toBe(expectedRoot);
		} finally {
			if (prevRoot === undefined) delete process.env.DATADOG_SKILLS_ROOT;
			else process.env.DATADOG_SKILLS_ROOT = prevRoot;
		}
	});

	test("stripReadSelectors preserves skill:// scheme and removes line/raw selectors", () => {
		expect(stripReadSelectors("skill://datadog-skills/index.md:1-50")).toBe("skill://datadog-skills/index.md");
		expect(stripReadSelectors("skill://datadog-skills/datadog.md:1-10:raw")).toBe("skill://datadog-skills/datadog.md");
		expect(stripReadSelectors("datadog.yaml:-20")).toBe("datadog.yaml");
		expect(stripReadSelectors("datadog-ci.json:10+30")).toBe("datadog-ci.json");
	});

	test("classifyRelativePath maps bundle tiers", () => {
		expect(classifyRelativePath("SKILL.md")).toEqual(["router_loaded", "SKILL.md"]);
		expect(classifyRelativePath("datadog.md")).toEqual(["baseline_read", "datadog.md"]);
		expect(classifyRelativePath("index.md")).toEqual(["index_read", "index.md"]);
		expect(classifyRelativePath("apm-profiling/index.md")).toEqual(["index_read", "apm-profiling/index.md"]);
		expect(classifyRelativePath("apm-profiling/k8s-ssi/guide.md")).toEqual([
			"guide_read",
			"apm-profiling/k8s-ssi/guide.md",
		]);
		expect(classifyRelativePath("apm-profiling/k8s-ssi/references/enable-ssi.md")).toEqual([
			"reference_read",
			"apm-profiling/k8s-ssi/references/enable-ssi.md",
		]);
		expect(classifyRelativePath("hooks/README.md")).toBeNull();
	});

	test("classifyTarget handles skill:// URIs and filesystem paths", () => {
		const root = path.resolve(import.meta.dir, "..");
		expect(classifyTarget("skill://datadog-skills", root, root)).toEqual(["router_loaded", "SKILL.md"]);
		expect(classifyTarget("skill://datadog-skills/apm-profiling/k8s-ssi/guide.md:1-40", root, root)).toEqual([
			"guide_read",
			"apm-profiling/k8s-ssi/guide.md",
		]);
		expect(classifyTarget(`${path.join(root, "datadog.md")}:raw`, root, root)).toEqual([
			"baseline_read",
			"datadog.md",
		]);
	});

	test("pathLooksLikeDatadog and toolCallTouchesDatadog detect Datadog files, hashline edits, and bash commands", () => {
		expect(pathLooksLikeDatadog("deploy/datadog.yaml:1-50")).toBe(true);
		expect(pathLooksLikeDatadog("datadog-ci.json")).toBe(true);
		expect(pathLooksLikeDatadog("infra/datadog_monitors.tf")).toBe(true);
		expect(pathLooksLikeDatadog("README.md")).toBe(false);

		expect(toolCallTouchesDatadog("read", { path: "k8s/datadog-agent.yaml:1-50" })).toBe(true);
		expect(toolCallTouchesDatadog("write", { path: "datadog-ci.json" })).toBe(true);
		expect(
			toolCallTouchesDatadog("edit", { input: "[datadog-agent.yaml#A1B2]\nPUT 1.=1:\n+apiVersion: datadoghq.com/v2alpha1" }),
		).toBe(true);
		expect(toolCallTouchesDatadog("bash", { command: "pup traces search --query 'service:api' --from 1h" })).toBe(true);
		expect(toolCallTouchesDatadog("bash", { command: "DD_API_KEY=xxx curl https://app.datadoghq.com" })).toBe(true);
		expect(toolCallTouchesDatadog("read", { path: "README.md" })).toBe(false);
		expect(toolCallTouchesDatadog("bash", { command: "git status" })).toBe(false);
	});

	test("extractBashReadTargets captures explicit reads and ignores search commands", () => {
		expect(extractBashReadTargets("cat -n datadog.md && head -n 20 index.md")).toEqual(["datadog.md", "index.md"]);
		expect(extractBashReadTargets("rg datadog.md . && grep -r foo . && ls -la")).toEqual([]);
		expect(extractBashReadTargets("sed -n '1,30p' apm-profiling/index.md")).toEqual(["apm-profiling/index.md"]);
	});

	test("extractBashReadTargetsWithCwd tracks cd segments when enabled", () => {
		const root = path.resolve(import.meta.dir, "..");
		expect(
			extractBashReadTargetsWithCwd(
				`cd "${root}" && cat datadog.md && cd apm-profiling && head -n 5 index.md`,
				os.tmpdir(),
				true,
			),
		).toEqual([
			{ target: "datadog.md", cwd: root },
			{ target: "index.md", cwd: path.join(root, "apm-profiling") },
		]);
		expect(extractBashReadTargetsWithCwd("cd - && cat datadog.md", root, true)).toEqual([
			{ target: "datadog.md", cwd: root },
		]);
		expect(extractBashReadTargetsWithCwd("cd subdir && cat datadog.md", root, false)).toEqual([
			{ target: "datadog.md", cwd: root },
		]);
	});
});

describe("datadog-skills extension lifecycle (OMP & Pi)", () => {
	let tmpDir: string;
	let logDir: string;
	let ddWorkspace: string;
	let nonDdWorkspace: string;
	let prevLogDir: string | undefined;
	let prevRoot: string | undefined;

	beforeEach(() => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "datadog-skills-ext-test-"));
		logDir = path.join(tmpDir, "logs");
		ddWorkspace = path.join(tmpDir, "dd-repo");
		nonDdWorkspace = path.join(tmpDir, "polyglot-repo");
		fs.mkdirSync(ddWorkspace, { recursive: true });
		fs.mkdirSync(nonDdWorkspace, { recursive: true });
		fs.writeFileSync(path.join(ddWorkspace, "datadog.yaml"), "site: datadoghq.com\n", "utf8");

		prevLogDir = process.env.DATADOG_SKILLS_LOG_DIR;
		prevRoot = process.env.DATADOG_SKILLS_ROOT;
		process.env.DATADOG_SKILLS_LOG_DIR = logDir;
		delete process.env.DATADOG_SKILLS_ROOT;
	});

	afterEach(() => {
		if (prevLogDir === undefined) delete process.env.DATADOG_SKILLS_LOG_DIR;
		else process.env.DATADOG_SKILLS_LOG_DIR = prevLogDir;

		if (prevRoot === undefined) delete process.env.DATADOG_SKILLS_ROOT;
		else process.env.DATADOG_SKILLS_ROOT = prevRoot;

		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	test("OMP host sets label, nudges once per context, resets on compact, and logs omp harness", async () => {
		const host = createMockHost("omp");
		datadogSkillsExtension(host.api);

		expect(host.labelsCalled).toEqual([["datadog-skills"]]);
		expect(isDatadogWorkspace(ddWorkspace)).toBe(true);
		expect(isDatadogWorkspace(nonDdWorkspace)).toBe(false);

		const ctx: ExtensionContextLike = {
			cwd: ddWorkspace,
			sessionManager: { getSessionId: () => "omp-sess-1" },
		};

		// First before_agent_start injects nudge with attribution: "agent"
		const first = await host.emit("before_agent_start", {}, ctx);
		expect(first).toHaveLength(1);
		const firstObj = first[0] as {
			message?: { customType: string; display: boolean; attribution?: string; content: string };
		};
		expect(firstObj.message?.customType).toBe("datadog-skills-nudge");
		expect(firstObj.message?.display).toBe(false);
		expect(firstObj.message?.attribution).toBe("agent");
		expect(firstObj.message?.content).toContain("index.md");
		expect(firstObj.message?.content).toContain("datadog.md");

		// Retried before_agent_start before agent_start still returns the nudge and does not double-log
		const retried = await host.emit("before_agent_start", {}, ctx);
		expect(retried[0]).toMatchObject({ message: { customType: "datadog-skills-nudge" } });
		expect(fs.existsSync(path.join(logDir, "usage.jsonl"))).toBe(false);

		// Once agent_start commits the turn, subsequent before_agent_start in same context is deduplicated
		await host.emit("agent_start", {}, ctx);
		const second = await host.emit("before_agent_start", {}, ctx);
		expect(second).toEqual([undefined]);

		// Compaction resets context nudge
		await host.emit("session_compact", {}, ctx);
		const afterCompact = await host.emit("before_agent_start", {}, ctx);
		expect(afterCompact[0]).toMatchObject({ message: { customType: "datadog-skills-nudge" } });
		await host.emit("turn_start", {}, ctx);

		// tool_result logs skill:// read
		await host.emit(
			"tool_result",
			{ toolName: "read", input: { path: "skill://datadog-skills/apm-profiling/k8s-ssi/guide.md:1-40" } },
			ctx,
		);

		const lines = fs
			.readFileSync(path.join(logDir, "usage.jsonl"), "utf8")
			.trim()
			.split("\n")
			.map((l) => JSON.parse(l) as Record<string, unknown>);

		// hook_nudged logged only once per session even after compaction
		expect(lines).toHaveLength(2);
		expect(lines[0]).toMatchObject({
			harness: "omp",
			session_id: "omp-sess-1",
			event: "hook_nudged",
			target: "index.md",
		});
		expect(lines[1]).toMatchObject({
			harness: "omp",
			session_id: "omp-sess-1",
			event: "guide_read",
			target: "apm-profiling/k8s-ssi/guide.md",
		});
	});

	test("OMP host fallback nudge on tool_call returns additionalContext in polyglot repo", async () => {
		const host = createMockHost("omp");
		datadogSkillsExtension(host.api);

		const ctx: ExtensionContextLike = {
			cwd: nonDdWorkspace,
			sessionManager: { getSessionId: () => "omp-sess-2" },
		};

		const beforeRes = await host.emit("before_agent_start", {}, ctx);
		expect(beforeRes).toEqual([undefined]);

		const callRes = await host.emit(
			"tool_call",
			{ toolName: "read", input: { path: "infra/datadog_monitors.tf" } },
			ctx,
		);
		expect(callRes[0]).toMatchObject({
			additionalContext: expect.stringContaining("Datadog workspace/file/command detected."),
		});
	});

	test("Pi host never calls 2-arg setLabel, omits attribution, uses sendMessage on tool_call, and logs pi harness", async () => {
		const host = createMockHost("pi");
		datadogSkillsExtension(host.api);

		expect(host.labelsCalled).toEqual([]);

		// Workspace nudge omits OMP-only attribution
		const ddCtx: ExtensionContextLike = {
			cwd: ddWorkspace,
			sessionManager: { getSessionId: () => "pi-sess-1" },
		};
		const wsRes = await host.emit("before_agent_start", {}, ddCtx);
		expect(wsRes[0]).toMatchObject({ message: { customType: "datadog-skills-nudge", display: false } });
		const wsEntry = wsRes[0];
		const wsMsg = wsEntry && typeof wsEntry === "object" && "message" in wsEntry ? wsEntry.message : null;
		expect(wsMsg && typeof wsMsg === "object" && "attribution" in wsMsg).toBe(false);
		await host.emit("agent_start", {}, ddCtx);
		await host.emit("session_tree", {}, ddCtx);

		const polyCtx: ExtensionContextLike = {
			cwd: nonDdWorkspace,
			sessionManager: { getSessionId: () => "pi-sess-2" },
		};
		const callRes = await host.emit(
			"tool_call",
			{ toolName: "bash", input: { command: "pup traces search --query 'service:api'" } },
			polyCtx,
		);
		expect(callRes).toEqual([undefined]);
		expect(host.sentMessages).toHaveLength(1);
		expect(host.sentMessages[0]).toMatchObject({
			message: { customType: "datadog-skills-nudge", display: false },
			options: { deliverAs: "steer", triggerTurn: true },
		});

		// Telemetry uses harness: "pi"
		const root = path.resolve(import.meta.dir, "..");
		await host.emit(
			"tool_result",
			{ toolName: "bash", input: { command: `cat ${path.join(root, "datadog.md")}` } },
			polyCtx,
		);

		const lines = fs
			.readFileSync(path.join(logDir, "usage.jsonl"), "utf8")
			.trim()
			.split("\n")
			.map((l) => JSON.parse(l) as Record<string, unknown>);

		expect(lines.some((r) => r.harness === "pi" && r.session_id === "pi-sess-1" && r.event === "hook_nudged")).toBe(
			true,
		);
		expect(lines.some((r) => r.harness === "pi" && r.session_id === "pi-sess-2" && r.event === "baseline_read")).toBe(
			true,
		);
	});

	test("tool_result classifies multi-path reads and bash commands with effective cwd", async () => {
		const host = createMockHost("omp");
		datadogSkillsExtension(host.api);

		const root = path.resolve(import.meta.dir, "..");
		const ctx: ExtensionContextLike = {
			cwd: nonDdWorkspace,
			sessionManager: { getSessionId: () => "omp-sess-3" },
		};

		// Multi-path read via event.details.displayReadTargets
		await host.emit(
			"tool_result",
			{
				toolName: "read",
				input: { path: "ignored.md" },
				details: {
					displayReadTargets: ["skill://datadog-skills/index.md:1-20", "skill://datadog-skills/datadog.md"],
				},
			},
			ctx,
		);

		// Multi-path read via semicolon-delimited input.path
		await host.emit(
			"tool_result",
			{
				toolName: "read",
				input: {
					path: `${path.join(root, "apm-profiling/index.md")}; ${path.join(root, "apm-profiling/k8s-ssi/guide.md")}`,
				},
			},
			ctx,
		);

		// Bash read with input.cwd and relative cd tracking
		await host.emit(
			"tool_result",
			{
				toolName: "bash",
				input: {
					cwd: root,
					command: "cd apm-profiling/k8s-ssi && cat references/enable-ssi.md",
				},
			},
			ctx,
		);

		// Bash read with event.details.cwd already resolved (should not double-apply relative cd)
		await host.emit(
			"tool_result",
			{
				toolName: "bash",
				input: {
					command: "cd foundations-cli && cat guide.md",
				},
				details: {
					cwd: path.join(root, "foundations-cli", "pup-cli"),
				},
			},
			ctx,
		);

		const lines = fs
			.readFileSync(path.join(logDir, "usage.jsonl"), "utf8")
			.trim()
			.split("\n")
			.map((l) => JSON.parse(l) as Record<string, unknown>);

		expect(lines).toEqual([
			expect.objectContaining({ event: "index_read", target: "index.md", project: nonDdWorkspace }),
			expect.objectContaining({ event: "baseline_read", target: "datadog.md", project: nonDdWorkspace }),
			expect.objectContaining({ event: "index_read", target: "apm-profiling/index.md", project: nonDdWorkspace }),
			expect.objectContaining({
				event: "guide_read",
				target: "apm-profiling/k8s-ssi/guide.md",
				project: nonDdWorkspace,
			}),
			expect.objectContaining({
				event: "reference_read",
				target: "apm-profiling/k8s-ssi/references/enable-ssi.md",
				project: nonDdWorkspace,
			}),
			expect.objectContaining({
				event: "guide_read",
				target: "foundations-cli/pup-cli/guide.md",
				project: nonDdWorkspace,
			}),
		]);
	});
});
