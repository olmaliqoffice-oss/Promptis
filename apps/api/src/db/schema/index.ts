// Shared schema index. Owned by the backend foundation; domain agents add tables in their
// own domain file (already re-exported below) and generate a NEW migration.
export * from './enums';
export * from './users';
export * from './wallet';
export * from './prompts';
export * from './studio';
export * from './assistant';
export * from './creator';
export * from './notifications';
export * from './jobs';
export * from './ai';
export * from './admin';
export * from './search';
export * from './agents';
