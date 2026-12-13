import type { ToolId } from '@/types/editor';

import type { Tool } from './types';
import { useNoTool } from './use-no-tool';
import { usePenTool } from './use-pen-tool';
import { useSelectTool } from './use-select-tool';

/** Registry: tool id → tool. The mapped type requires an entry for every `ToolId`. */
export const tools: { [K in ToolId]: Tool } = {
  pen: { id: 'pen', useTool: usePenTool },
  sticker: { id: 'sticker', useTool: useNoTool },
  select: { id: 'select', useTool: useSelectTool },
};

export type { Tool, ToolContext, ToolHandle } from './types';
