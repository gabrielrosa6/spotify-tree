export interface TreeNode {
  id: string
  name: string
  type: 'artist' | 'release-group' | 'release' | 'recording' | 'custom'
  data?: Record<string, unknown>
  children: TreeNode[]
  parentId?: string | null
}

export interface TraversalResult {
  order: string[]
  visitedNodes: TreeNode[]
}

export interface SearchResult {
  found: boolean
  node?: TreeNode
  path: string[]
}

export type TraversalType = 'preorder' | 'inorder' | 'postorder' | 'bfs' | 'dfs'
