
import { useRef, useEffect, useState, useCallback, useMemo } from 'react'
import { TreeNode as TreeNodeType } from '@/lib/tree-types'
import { cn } from '@/lib/utils'
import { Music, Disc, Album, AudioLines, Star, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ClassicTreeViewProps {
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

interface NodePosition {
  x: number
  y: number
  node: TreeNodeType
}

const NODE_RADIUS = 30
const LEVEL_HEIGHT = 100
const MIN_NODE_SPACING = 80
const PADDING = 60

// Spotify color palette
const typeColors: Record<string, { fill: string; stroke: string; text: string }> = {
  artist: { fill: '#1ED76020', stroke: '#1ED760', text: '#1ED760' },
  'release-group': { fill: '#1DB95420', stroke: '#1DB954', text: '#1DB954' },
  release: { fill: '#B3B3B320', stroke: '#B3B3B3', text: '#B3B3B3' },
  recording: { fill: '#53535320', stroke: '#535353', text: '#FFFFFF' },
  custom: { fill: '#1ED76020', stroke: '#1ED760', text: '#1ED760' }
}

const typeLabels: Record<string, string> = {
  artist: 'Artista',
  'release-group': 'Álbum/EP',
  release: 'Lançamento',
  recording: 'Faixa',
  custom: 'Personalizado'
}

export function ClassicTreeView({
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
}: ClassicTreeViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerSize, setContainerSize] = useState({ width: 800, height: 600 })

  // Observe container size
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height
        })
      }
    })

    resizeObserver.observe(container)
    return () => resizeObserver.disconnect()
  }, [])

  // Calculate tree positions
  const { positions, dimensions } = useMemo(() => {
    if (!tree) return { positions: [], dimensions: { width: 800, height: 600 } }

    const positions: NodePosition[] = []
    let maxX = 0
    let maxY = 0

    // First pass: count leaf nodes for each subtree
    function countLeaves(node: TreeNodeType): number {
      if (node.children.length === 0) return 1
      return node.children.reduce((sum, child) => sum + countLeaves(child), 0)
    }

    // Second pass: position nodes
    function positionNode(node: TreeNodeType, level: number, startX: number): { x: number; width: number } {
      const y = level * LEVEL_HEIGHT + PADDING
      maxY = Math.max(maxY, y)

      if (node.children.length === 0) {
        // Leaf node
        const x = startX + MIN_NODE_SPACING / 2
        positions.push({ x, y, node })
        maxX = Math.max(maxX, x + MIN_NODE_SPACING / 2)
        return { x, width: MIN_NODE_SPACING }
      }

      // Position children first
      let currentX = startX
      const childPositions: { x: number; width: number }[] = []

      for (const child of node.children) {
        const childResult = positionNode(child, level + 1, currentX)
        childPositions.push(childResult)
        currentX += childResult.width
      }

      // Position parent centered above children
      const totalWidth = currentX - startX
      const firstChildX = childPositions[0].x
      const lastChildX = childPositions[childPositions.length - 1].x
      const x = (firstChildX + lastChildX) / 2

      positions.push({ x, y, node })
      maxX = Math.max(maxX, x + MIN_NODE_SPACING / 2)

      return { x, width: totalWidth }
    }

    positionNode(tree, 0, 0)

    return {
      positions,
      dimensions: {
        width: Math.max(containerSize.width, maxX + PADDING * 2),
        height: Math.max(containerSize.height - 40, maxY + PADDING + NODE_RADIUS * 2)
      }
    }
  }, [tree, containerSize.width, containerSize.height])

  // Create a map for quick position lookups
  const positionMap = useMemo(() => {
    const map = new Map<string, NodePosition>()
    positions.forEach(pos => map.set(pos.node.id, pos))
    return map
  }, [positions])

  // Find root node
  const rootNodeId = positions.length > 0 
    ? positions.reduce((min, pos) => pos.y < min.y ? pos : min, positions[0]).node.id 
    : null

  // Get selected node
  const selectedNode = selectedNodeId 
    ? positions.find(p => p.node.id === selectedNodeId)?.node 
    : null
  const isRootSelected = selectedNodeId === rootNodeId

  if (!tree) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <p>Nenhuma árvore carregada. Busque um artista para começar.</p>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="h-full w-full overflow-auto bg-muted/20 relative">
      {/* Fixed action bar */}
      {selectedNode && (
        <div className="fixed bottom-6 left-72 z-50 flex items-center gap-2 bg-card border border-border rounded-lg p-2 shadow-lg">
          <div className="text-sm text-muted-foreground px-2 border-r border-border mr-1">
            <span className="font-medium text-foreground">{selectedNode.name.length > 20 ? selectedNode.name.substring(0, 20) + '...' : selectedNode.name}</span>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5 text-xs"
            onClick={() => onAddChild(selectedNode.id)}
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar Filho
          </Button>
          {!isRootSelected && (
            <Button
              size="sm"
              variant="destructive"
              className="gap-1.5 text-xs"
              onClick={() => onDeleteNode(selectedNode.id)}
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remover
            </Button>
          )}
        </div>
      )}
      
      <svg
        width={dimensions.width}
        height={dimensions.height}
        className="block"
      >
        {/* Connections */}
        <g>
          {positions.map(({ node, x, y }) => 
            node.children.map(child => {
              const childPos = positionMap.get(child.id)
              if (!childPos) return null

              const isInPath = pathIds.includes(node.id) && pathIds.includes(child.id)
              const isTraversed = 
                traversalOrder.indexOf(node.id) !== -1 && 
                traversalOrder.indexOf(child.id) !== -1 &&
                traversalOrder.indexOf(node.id) <= currentTraversalIndex &&
                traversalOrder.indexOf(child.id) <= currentTraversalIndex

              // Curved line
              const startY = y + NODE_RADIUS
              const endY = childPos.y - NODE_RADIUS
              const midY = (startY + endY) / 2

              return (
                <path
                  key={`${node.id}-${child.id}`}
                  d={`M ${x} ${startY} 
                      C ${x} ${midY}, ${childPos.x} ${midY}, ${childPos.x} ${endY}`}
                  fill="none"
                  stroke={
                    isTraversed 
                      ? '#3b82f6' 
                      : isInPath 
                        ? '#a855f7' 
                        : '#374151'
                  }
                  strokeWidth={isTraversed || isInPath ? 2.5 : 1.5}
                  className="transition-all duration-300"
                />
              )
            })
          )}
        </g>

        {/* Nodes */}
        <g>
          {positions.map(({ node, x, y }) => {
            const isSelected = selectedNodeId === node.id
            const isHovered = hoveredNodeId === node.id
            const isInPath = pathIds.includes(node.id)
            const traversalIndex = traversalOrder.indexOf(node.id)
            const isCurrentTraversal = traversalIndex !== -1 && traversalIndex <= currentTraversalIndex
            const isActiveTraversal = traversalIndex !== -1 && traversalIndex === currentTraversalIndex
            const isSearchResult = searchResultId === node.id
            const isRoot = node.id === rootNodeId
            const colors = typeColors[node.type] || typeColors.custom

            // Get short label
            const getLabel = () => {
              const name = node.name
              if (name.length <= 3) return name
              const words = name.split(' ').filter(w => w.length > 0)
              if (words.length >= 2) {
                return words.slice(0, 2).map(w => w[0]).join('').toUpperCase()
              }
              return name.substring(0, 2).toUpperCase()
            }

            // Determine stroke color
            const getStrokeColor = () => {
              if (isSearchResult) return '#f97316'
              if (isCurrentTraversal) return '#3b82f6'
              if (isInPath) return '#a855f7'
              if (isSelected) return '#22c55e'
              return colors.stroke
            }

            // Determine fill color
            const getFillColor = () => {
              if (isSearchResult) return '#f9731630'
              if (isCurrentTraversal) return '#3b82f630'
              if (isInPath) return '#a855f725'
              if (isSelected) return '#22c55e20'
              if (isHovered) return '#ffffff15'
              return colors.fill
            }
            
            // Text color
            const getTextColor = () => {
              if (isSearchResult || isCurrentTraversal || isInPath || isSelected) return '#ffffff'
              return '#ffffff'
            }

            return (
              <g key={node.id}>
                {/* Pulse animation only for the active traversal step */}
                {isActiveTraversal && (
                  <circle
                    cx={x}
                    cy={y}
                    r={NODE_RADIUS + 8}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    opacity={0.5}
                    className="animate-ping"
                  />
                )}

                {/* Selection ring */}
                {(isSelected || isSearchResult) && (
                  <circle
                    cx={x}
                    cy={y}
                    r={NODE_RADIUS + 5}
                    fill="none"
                    stroke={isSearchResult ? '#f97316' : '#22c55e'}
                    strokeWidth={2}
                    opacity={0.6}
                  />
                )}

                {/* Main node circle */}
                <circle
                  cx={x}
                  cy={y}
                  r={NODE_RADIUS}
                  fill={getFillColor()}
                  stroke={getStrokeColor()}
                  strokeWidth={2}
                  className="cursor-pointer transition-all duration-200 hover:brightness-110"
                  onClick={() => onSelectNode(node)}
                  onMouseEnter={() => onHoverNode(node)}
                  onMouseLeave={() => onHoverNode(null)}
                />

                {/* Node label */}
                <text
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={getTextColor()}
                  fontSize="11"
                  fontWeight="600"
                  className="pointer-events-none select-none"
                >
                  {getLabel()}
                </text>

                {/* Children count badge */}
                {node.children.length > 0 && (
                  <>
                    <circle
                      cx={x + NODE_RADIUS - 5}
                      cy={y - NODE_RADIUS + 5}
                      r={10}
                      fill="#1f2937"
                      stroke="#4b5563"
                      strokeWidth={1}
                    />
                    <text
                      x={x + NODE_RADIUS - 5}
                      y={y - NODE_RADIUS + 5}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#9ca3af"
                      fontSize="9"
                      fontWeight="500"
                      className="pointer-events-none select-none"
                    >
                      {node.children.length}
                    </text>
                  </>
                )}

                {/* Tooltip on hover */}
                {isHovered && (
                  <foreignObject
                    x={x - 100}
                    y={y + NODE_RADIUS + 12}
                    width={200}
                    height={80}
                    className="pointer-events-none overflow-visible"
                  >
                    <div className="bg-popover border border-border rounded-lg p-3 shadow-lg text-xs">
                      <p className="font-semibold text-foreground truncate mb-1">{node.name}</p>
                      <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-muted-foreground">
                        <span>Tipo: {typeLabels[node.type] || node.type}</span>
                        <span>Filhos: {node.children.length}</span>
                      </div>
                    </div>
                  </foreignObject>
                )}
              </g>
            )
          })}
        </g>
      </svg>
    </div>
  )
}
