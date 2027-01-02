/**
 * @angnative/testing — shared conformance suite + fake backend.
 *
 * The keystone of the AngNative plan (TaskList §4): the same JSON fixtures
 * run on the TS fake backend and the Rust host, both must pass. This keeps
 * every new platform shell honest without rewriting tests.
 *
 * Exports:
 *   - FakeBackend — TS implementation of the TS↔Rust boundary
 *   - runFixture / loadFixture — fixture harness helpers
 *   - NodeSnapshot, FakeBackendResult — observation types
 */

export { FakeBackend, type FakeBackendResult, type NodeSnapshot } from './fake-backend';
// Phase 0.6.3 — contract-level hardware capability token ids.
export {
  HARDWARE_CAPABILITY_TOKENS,
  HARDWARE_CAPABILITY_FALLBACKS,
  capabilityPropertyKey,
  capabilityFixtureName,
  type HardwareCapabilityToken,
} from './capability-tokens';
// Phase 0.8.3 — contract-only capability plugin registry ids.
export {
  HOST_TASK_KINDS,
  allProbeKinds,
  capabilityProbeKind,
  probeTaskFor,
  isProbeTask,
  type CapabilityProbeTask,
  type HostTaskKind,
} from './capability-plugin-contract';
// Phase 0.6.1 — Node-only standalone component harness (test-only API).
export {
  mountNativeComponent,
  NativeComponentHarness,
  type NativeComponentHarnessOptions,
} from './component-harness';
export {
  loadManifest,
  loadFixture,
  runFixture,
  SUPPORTED_EXPECT_KEYS,
  SUPPORTED_NODE_KEYS,
  type Fixture,
  type FixtureExpect,
  type NodeExpect,
  type CapabilityExpect,
} from './conformance';
export {
  MutantReparentNoDetach,
  MutantRemoveChildNoCheck,
  MutantSetTextNoOp,
  MutantSetStyleSilentUnknown,
  MutantCreateNodeSilentUnknown,
  MutantInsertChildWrongIndex,
  MutantSetPropertyNullKeeps,
  ALL_MUTANTS,
} from './mutant-backend';
export {
  MAESTRO_AREAS,
  renderMaestroFlow,
  validateMaestroFlows,
  type MaestroArea,
  type MaestroFlow,
  type MaestroFlowIssue,
  type MaestroSelector,
  type MaestroStep,
} from './maestro-flows';
