
import { TreeNode as TreeNodeType } from '@/lib/tree-types'
import { TreeNodeComponent } from './tree-node'
import { ScrollArea } from '@/components/ui/scroll-area'

interface TreeViewerProps {
  tree: TreeNodeType | null
  selectedNodeId: string | null
  hoveredNodeId: string | null
  pathIds: string[]
  traversalOrder: string[]
  currentTraversalIndex: number
  searchResultId: string | null
  onSelectNode: (node: TreeNodeType | null) => void
  onHoverNode: (node: TreeNodeType | null) => void
  onAddChild: (parentId: string) => void
  onDeleteNode: (nodeId: string) => void
}

export function TreeViewer({
  tree,
  selectedNodeId,
  hoveredNodeId,
  pathIds,
  traversalOrder,
  currentTraversalIndex,
  searchResultId,
  onSelectNode,
  onHoverNode,
  onAddChild,
  onDeleteNode
}: TreeViewerProps) {
  if (!tree) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[#B3B3B3] gap-4">
        <div className="w-16 h-16 rounded-full bg-[#282828] flex items-center justify-center">
          <svg className="w-8 h-8 text-[#1ED760]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
          </svg>
        </div>
        <div className="text-center">
          <p className="font-semibold text-white">Nenhuma árvore carregada</p>
          <p className="text-sm">Busque um artista para começar</p>
        </div>
      </div>
    )
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-4">
        <RecursiveTreeNode
          node={tree}
          level={0}
          selectedNodeId={selectedNodeId}
          hoveredNodeId={hoveredNodeId}
          pathIds={pathIds}
          traversalOrder={traversalOrder}
          currentTraversalIndex={currentTraversalIndex}
          searchResultId={searchResultId}
          onSelectNode={onSelectNode}
          onHoverNode={onHoverNode}
          onAddChild={onAddChild}
          onDeleteNode={onDeleteNode}
        />
      </div>
    </ScrollArea>
  )
}

interface RecursiveTreeNodeProps {
  node: TreeNodeType
  level: number
  selectedNodeId: string | null
  hoveredNodeId: string | null
  pathIds: string[]
  traversalOrder: string[]
  currentTraversalIndex: number
  searchResultId: string | null
  onSelectNode: (node: TreeNodeType | null) => void
  onHoverNode: (node: TreeNodeType | null) => void
  onAddChild: (parentId: string) => void
  onDeleteNode: (nodeId: string) => void
}

function RecursiveTreeNode({
  node,
  level,
  selectedNodeId,
  hoveredNodeId,
  pathIds,
  traversalOrder,
  currentTraversalIndex,
  searchResultId,
  onSelectNode,
  onHoverNode,
  onAddChild,
  onDeleteNode
}: RecursiveTreeNodeProps) {
  const isSelected = selectedNodeId === node.id
  const isHovered = hoveredNodeId === node.id
  const isInPath = pathIds.includes(node.id)
  const traversalIndex = traversalOrder.indexOf(node.id)
  const isCurrentTraversal = traversalIndex !== -1 && traversalIndex <= currentTraversalIndex
  const isSearchResult = searchResultId === node.id

  return (
    <TreeNodeComponent
      node={node}
      level={level}
      isSelected={isSelected}
      isHovered={isHovered}
      isInPath={isInPath}
      isCurrentTraversal={isCurrentTraversal}
      isSearchResult={isSearchResult}
      degree={node.children.length}
      onSelect={onSelectNode}
      onHover={onHoverNode}
      onAddChild={onAddChild}
      onDelete={onDeleteNode}
    />
  )
}
