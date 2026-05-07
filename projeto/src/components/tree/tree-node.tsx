
import { motion } from 'framer-motion'
import { TreeNode as TreeNodeType } from '@/lib/tree-types'
import { cn } from '@/lib/utils'
import { Music, Disc, Album, AudioLines, Star, ChevronRight, ChevronDown, Plus, X } from 'lucide-react'
import { useState } from 'react'

interface TreeNodeProps {
  node: TreeNodeType
  level: number
  isSelected: boolean
  isHovered: boolean
  isInPath: boolean
  isCurrentTraversal: boolean
  isSearchResult: boolean
  degree: number
  onSelect: (node: TreeNodeType) => void
  onHover: (node: TreeNodeType | null) => void
  onAddChild: (parentId: string) => void
  onDelete: (nodeId: string) => void
}

const typeIcons = {
  artist: Music,
  'release-group': Album,
  release: Disc,
  recording: AudioLines,
  custom: Star
}

// Spotify color scheme
const typeColors = {
  artist: 'bg-[#1ED760]/10 border-[#1ED760]/30 hover:bg-[#1ED760]/20',
  'release-group': 'bg-[#1DB954]/10 border-[#1DB954]/30 hover:bg-[#1DB954]/20',
  release: 'bg-[#B3B3B3]/10 border-[#B3B3B3]/30 hover:bg-[#B3B3B3]/20',
  recording: 'bg-[#535353]/10 border-[#535353]/30 hover:bg-[#535353]/20',
  custom: 'bg-[#1ED760]/10 border-[#1ED760]/30 hover:bg-[#1ED760]/20'
}

const typeIconColors = {
  artist: 'text-[#1ED760]',
  'release-group': 'text-[#1DB954]',
  release: 'text-[#B3B3B3]',
  recording: 'text-[#535353]',
  custom: 'text-[#1ED760]'
}

const typeLabels = {
  artist: 'Artista',
  'release-group': 'Álbum/EP',
  release: 'Lançamento',
  recording: 'Faixa',
  custom: 'Personalizado'
}

export function TreeNodeComponent({
  node,
  level,
  isSelected,
  isHovered,
  isInPath,
  isCurrentTraversal,
  isSearchResult,
  degree,
  onSelect,
  onHover,
  onAddChild,
  onDelete
}: TreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(level < 2)
  const Icon = typeIcons[node.type]
  const hasChildren = node.children.length > 0

  return (
    <div className="relative">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: level * 0.05 }}
        className="relative"
      >
        {/* Connection line */}
        {level > 0 && (
          <div className="absolute -left-4 top-4 w-4 h-px bg-[#282828]" />
        )}

        {/* Node card - Spotify style */}
        <motion.div
          className={cn(
            'relative flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition-all duration-200',
            typeColors[node.type],
            isSelected && 'ring-2 ring-[#1ED760] bg-[#282828]',
            isHovered && !isSelected && 'bg-[#282828]',
            isInPath && 'ring-2 ring-[#1DB954]',
            isCurrentTraversal && 'ring-2 ring-white animate-pulse',
            isSearchResult && 'ring-2 ring-white bg-[#282828]'
          )}
          onClick={() => onSelect(node)}
          onMouseEnter={() => onHover(node)}
          onMouseLeave={() => onHover(null)}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          {/* Expand/Collapse button */}
          {hasChildren && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                setIsExpanded(!isExpanded)
              }}
              className="p-1 rounded-full hover:bg-[#3E3E3E] transition-colors"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-[#B3B3B3]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[#B3B3B3]" />
              )}
            </button>
          )}

          {/* Icon */}
          <div className={cn('p-2 rounded-md bg-[#282828]', typeIconColors[node.type])}>
            <Icon className="w-4 h-4" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{node.name}</p>
            <p className="text-xs text-[#B3B3B3]">{typeLabels[node.type]}</p>
          </div>

          {/* Degree badge */}
          {degree > 0 && (
            <span className="px-2 py-1 text-xs rounded-full bg-[#282828] text-[#B3B3B3] font-medium">
              {degree}
            </span>
          )}

          {/* Action buttons when selected */}
          {isSelected && (
            <div className="flex items-center gap-1 ml-2">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onAddChild(node.id)
                }}
                className="p-1.5 rounded-full bg-[#1ED760] hover:bg-[#1DB954] text-black transition-colors"
                title="Adicionar filho"
              >
                <Plus className="w-3 h-3" />
              </button>
              {level > 0 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete(node.id)
                  }}
                  className="p-1.5 rounded-full bg-[#E91429] hover:bg-[#E91429]/80 text-white transition-colors"
                  title="Remover nó"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )}
        </motion.div>
      </motion.div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="ml-6 mt-2 space-y-2 border-l border-[#282828] pl-4">
          {node.children.map((child) => (
            <TreeNodeComponentWrapper
              key={child.id}
              node={child}
              level={level + 1}
              isSelected={isSelected}
              isHovered={isHovered}
              isInPath={isInPath}
              isCurrentTraversal={isCurrentTraversal}
              isSearchResult={isSearchResult}
              onSelect={onSelect}
              onHover={onHover}
              onAddChild={onAddChild}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  )
}

interface TreeNodeWrapperProps {
  node: TreeNodeType
  level: number
  isSelected: boolean
  isHovered: boolean
  isInPath: boolean
  isCurrentTraversal: boolean
  isSearchResult: boolean
  onSelect: (node: TreeNodeType) => void
  onHover: (node: TreeNodeType | null) => void
  onAddChild: (parentId: string) => void
  onDelete: (nodeId: string) => void
}

function TreeNodeComponentWrapper(props: TreeNodeWrapperProps) {
  return (
    <TreeNodeComponent
      {...props}
      degree={props.node.children.length}
    />
  )
}

export { TreeNodeComponentWrapper }
