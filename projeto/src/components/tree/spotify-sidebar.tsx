
import { useState, useEffect, useRef } from 'react'
import { TreeNode, TraversalType } from '@/lib/tree-types'
import { searchAllNodes } from '@/lib/tree-algorithms'
import { ArtistSearch } from './artist-search'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Search, 
  Home,
  Library,
  Plus,
  Play,
  RotateCcw,
  ArrowDownUp,
  Layers,
  GitBranch,
  ChevronRight,
  Disc,
  Music,
  User,
  Album,
  TreeDeciduous
} from 'lucide-react'

interface SpotifySidebarProps {
  onSearch: (query: string, method: 'dfs' | 'bfs') => void
  onSearchById: (nodeId: string, method: 'dfs' | 'bfs') => void
  onTraversal: (type: TraversalType) => void
  onLoadArtist: (name: string) => void
  onLoadSample: () => void
  onClearHighlights: () => void
  selectedNode: TreeNode | null
  treeHeight: number
  nodeCount: number
  isLoading: boolean
  isAnimating: boolean
  traversalOrder: string[]
  currentTraversalIndex: number
  searchPath: string[]
  searchResultNode: TreeNode | null
  tree: TreeNode | null
  isCollapsed: boolean
  onToggleCollapse: () => void
}

function findNodeById(root: TreeNode | null, id: string): TreeNode | null {
  if (!root) return null
  if (root.id === id) return root
  for (const child of root.children) {
    const found = findNodeById(child, id)
    if (found) return found
  }
  return null
}

function getNodeIcon(type: string) {
  switch (type) {
    case 'artist': return User
    case 'release-group': return Album
    case 'release': return Disc
    case 'recording': return Music
    default: return TreeDeciduous
  }
}

export function SpotifySidebar({
  onSearch,
  onSearchById,
  onTraversal,
  onLoadArtist,
  onLoadSample,
  onClearHighlights,
  selectedNode,
  treeHeight,
  nodeCount,
  isLoading,
  isAnimating,
  traversalOrder,
  currentTraversalIndex,
  searchPath,
  searchResultNode,
  tree,
  isCollapsed,
}: SpotifySidebarProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchMethod, setSearchMethod] = useState<'dfs' | 'bfs'>('dfs')
  const [suggestions, setSuggestions] = useState<TreeNode[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1)
  const [activeSection, setActiveSection] = useState<'home' | 'search' | 'library'>('home')
  const inputRef = useRef<HTMLInputElement>(null)
  const suggestionsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (searchQuery.trim().length > 0 && tree) {
      const matches = searchAllNodes(tree, searchQuery, 8)
      setSuggestions(matches)
      setShowSuggestions(matches.length > 0)
      setSelectedSuggestionIndex(-1)
    } else {
      setSuggestions([])
      setShowSuggestions(false)
    }
  }, [searchQuery, tree])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        suggestionsRef.current && 
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSearch = () => {
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim(), searchMethod)
      setShowSuggestions(false)
    }
  }

  const handleSelectSuggestion = (node: TreeNode) => {
    setSearchQuery(node.name)
    setShowSuggestions(false)
    onSearchById(node.id, searchMethod)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) {
      if (e.key === 'Enter') handleSearch()
      return
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setSelectedSuggestionIndex(prev => prev < suggestions.length - 1 ? prev + 1 : prev)
        break
      case 'ArrowUp':
        e.preventDefault()
        setSelectedSuggestionIndex(prev => prev > 0 ? prev - 1 : -1)
        break
      case 'Enter':
        e.preventDefault()
        if (selectedSuggestionIndex >= 0) {
          handleSelectSuggestion(suggestions[selectedSuggestionIndex])
        } else {
          handleSearch()
        }
        break
      case 'Escape':
        setShowSuggestions(false)
        break
    }
  }

  const pathNodes = searchPath.map(id => findNodeById(tree, id)).filter(Boolean) as TreeNode[]

  if (isCollapsed) {
    return (
      <aside className="w-[72px] bg-[#000000] flex flex-col items-center py-4 gap-2">
        <button
          onClick={() => setActiveSection('home')}
          className={`p-3 rounded-lg transition-colors ${
            activeSection === 'home' ? 'bg-[#282828] text-white' : 'text-[#B3B3B3] hover:text-white'
          }`}
        >
          <Home className="w-6 h-6" />
        </button>
        <button
          onClick={() => setActiveSection('search')}
          className={`p-3 rounded-lg transition-colors ${
            activeSection === 'search' ? 'bg-[#282828] text-white' : 'text-[#B3B3B3] hover:text-white'
          }`}
        >
          <Search className="w-6 h-6" />
        </button>
        <button
          onClick={() => setActiveSection('library')}
          className={`p-3 rounded-lg transition-colors ${
            activeSection === 'library' ? 'bg-[#282828] text-white' : 'text-[#B3B3B3] hover:text-white'
          }`}
        >
          <Library className="w-6 h-6" />
        </button>
      </aside>
    )
  }

  return (
    <aside className="w-[340px] flex flex-col gap-2 p-2 bg-[#000000]">
      {/* Navigation Section */}
      <div className="bg-[#121212] rounded-lg p-4">
        <nav className="flex flex-col gap-4">
          <button
            onClick={() => setActiveSection('home')}
            className={`flex items-center gap-4 font-bold text-base transition-colors ${
              activeSection === 'home' ? 'text-white' : 'text-[#B3B3B3] hover:text-white'
            }`}
          >
            <Home className="w-6 h-6" />
            Início
          </button>
          <button
            onClick={() => setActiveSection('search')}
            className={`flex items-center gap-4 font-bold text-base transition-colors ${
              activeSection === 'search' ? 'text-white' : 'text-[#B3B3B3] hover:text-white'
            }`}
          >
            <Search className="w-6 h-6" />
            Buscar
          </button>
        </nav>
      </div>

      {/* Library Section */}
      <div className="flex-1 bg-[#121212] rounded-lg flex flex-col overflow-hidden">
        {/* Library Header */}
        <div className="p-4 flex items-center justify-between">
          <button
            onClick={() => setActiveSection('library')}
            className={`flex items-center gap-3 font-bold text-base transition-colors ${
              activeSection === 'library' ? 'text-white' : 'text-[#B3B3B3] hover:text-white'
            }`}
          >
            <Library className="w-6 h-6" />
            Sua Biblioteca
          </button>
          <button
            onClick={onLoadSample}
            disabled={isLoading}
            className="p-2 rounded-full text-[#B3B3B3] hover:text-white hover:bg-[#282828] transition-colors"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <ScrollArea className="flex-1 px-2">
          {activeSection === 'home' && (
            <div className="p-2 space-y-4">
              {/* Artist Search */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white px-2">Carregar Artista</h3>
                <ArtistSearch 
                  onSelectArtist={onLoadArtist}
                  isLoading={isLoading}
                />
              </div>

              {/* Quick Actions */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-white px-2">Ações Rápidas</h3>
                <button
                  onClick={onLoadSample}
                  disabled={isLoading}
                  className="w-full flex items-center gap-3 p-3 rounded-lg bg-[#282828] hover:bg-[#3E3E3E] transition-colors text-left"
                >
                  <div className="w-12 h-12 rounded-md bg-gradient-to-br from-[#1ED760] to-[#1DB954] flex items-center justify-center">
                    <TreeDeciduous className="w-6 h-6 text-black" />
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">Carregar Exemplo</p>
                    <p className="text-xs text-[#B3B3B3]">Árvore de demonstração</p>
                  </div>
                </button>
              </div>

              {/* Metrics */}
              {nodeCount > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-white px-2">Métricas</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-3 rounded-lg bg-[#282828]">
                      <p className="text-2xl font-bold text-[#1ED760]">{treeHeight}</p>
                      <p className="text-xs text-[#B3B3B3]">Altura</p>
                    </div>
                    <div className="p-3 rounded-lg bg-[#282828]">
                      <p className="text-2xl font-bold text-[#1ED760]">{nodeCount}</p>
                      <p className="text-xs text-[#B3B3B3]">Nós</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Selected Node */}
              {selectedNode && (
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-white px-2">Nó Selecionado</h3>
                  <div className="p-3 rounded-lg bg-[#282828]">
                    <div className="flex items-center gap-3">
                      {(() => {
                        const Icon = getNodeIcon(selectedNode.type)
                        return (
                          <div className="w-10 h-10 rounded-md bg-[#1ED760]/20 flex items-center justify-center">
                            <Icon className="w-5 h-5 text-[#1ED760]" />
                          </div>
                        )
                      })()}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-white text-sm truncate">{selectedNode.name}</p>
                        <p className="text-xs text-[#B3B3B3]">{selectedNode.children.length} filhos</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeSection === 'search' && (
            <div className="p-2 space-y-4">
              {/* Tree Search */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white px-2">Buscar na Árvore</h3>
                <div className="relative">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#B3B3B3]" />
                    <input
                      ref={inputRef}
                      type="text"
                      placeholder="O que você quer buscar?"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={handleKeyDown}
                      onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                      className="w-full h-10 pl-10 pr-4 rounded-full bg-[#282828] text-white text-sm placeholder:text-[#B3B3B3] focus:outline-none focus:ring-2 focus:ring-white"
                    />
                  </div>

                  {/* Suggestions */}
                  {showSuggestions && suggestions.length > 0 && (
                    <div 
                      ref={suggestionsRef}
                      className="absolute z-50 w-full mt-2 bg-[#282828] rounded-lg shadow-xl overflow-hidden"
                    >
                      {suggestions.map((node, index) => {
                        const Icon = getNodeIcon(node.type)
                        const isSelected = index === selectedSuggestionIndex
                        return (
                          <button
                            key={node.id}
                            className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                              isSelected ? 'bg-[#3E3E3E]' : 'hover:bg-[#3E3E3E]'
                            }`}
                            onClick={() => handleSelectSuggestion(node)}
                            onMouseEnter={() => setSelectedSuggestionIndex(index)}
                          >
                            <Icon className="w-5 h-5 text-[#B3B3B3]" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-white truncate">{node.name}</p>
                              <p className="text-xs text-[#B3B3B3] capitalize">{node.type}</p>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>

                {/* Search Method */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setSearchMethod('dfs')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-full text-sm font-semibold transition-colors ${
                      searchMethod === 'dfs'
                        ? 'bg-[#1ED760] text-black'
                        : 'bg-[#282828] text-[#B3B3B3] hover:text-white'
                    }`}
                  >
                    <GitBranch className="w-4 h-4" />
                    DFS
                  </button>
                  <button
                    onClick={() => setSearchMethod('bfs')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-full text-sm font-semibold transition-colors ${
                      searchMethod === 'bfs'
                        ? 'bg-[#1ED760] text-black'
                        : 'bg-[#282828] text-[#B3B3B3] hover:text-white'
                    }`}
                  >
                    <Layers className="w-4 h-4" />
                    BFS
                  </button>
                </div>

                <button
                  onClick={handleSearch}
                  disabled={!searchQuery.trim() || nodeCount === 0}
                  className="w-full py-3 rounded-full bg-[#1ED760] hover:bg-[#1DB954] hover:scale-[1.02] text-black font-bold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  Buscar
                </button>
              </div>

              {/* Search Result */}
              {searchResultNode && pathNodes.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-white px-2">Resultado</h3>
                  <div className="p-3 rounded-lg bg-[#282828] border border-[#1ED760]/30">
                    <div className="flex items-center gap-3 mb-3">
                      {(() => {
                        const Icon = getNodeIcon(searchResultNode.type)
                        return (
                          <div className="w-10 h-10 rounded-md bg-[#1ED760]/20 flex items-center justify-center">
                            <Icon className="w-5 h-5 text-[#1ED760]" />
                          </div>
                        )
                      })()}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-white text-sm truncate">{searchResultNode.name}</p>
                        <p className="text-xs text-[#B3B3B3] capitalize">{searchResultNode.type}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-1 mb-3">
                      <p className="text-xs text-[#B3B3B3]">Caminho ({pathNodes.length} níveis)</p>
                      <div className="flex flex-wrap gap-1">
                        {pathNodes.map((node, index) => (
                          <span key={node.id} className="flex items-center text-xs">
                            <span className="text-white truncate max-w-[80px]">{node.name}</span>
                            {index < pathNodes.length - 1 && (
                              <ChevronRight className="w-3 h-3 text-[#535353] mx-1" />
                            )}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSearchQuery('')
                        onClearHighlights()
                      }}
                      className="w-full py-2 rounded-full bg-transparent border border-[#535353] text-white text-xs font-semibold hover:border-white transition-colors"
                    >
                      Limpar Busca
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeSection === 'library' && (
            <div className="p-2 space-y-4">
              {/* Traversals */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-white px-2">Caminhamentos</h3>
                <div className="space-y-1">
                  <button
                    onClick={() => onTraversal('preorder')}
                    disabled={isAnimating || nodeCount === 0}
                    className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-[#282828] transition-colors text-left disabled:opacity-50"
                  >
                    <div className="w-10 h-10 rounded-md bg-[#282828] flex items-center justify-center">
                      <Play className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-white text-sm">Pré-ordem</p>
                      <p className="text-xs text-[#B3B3B3]">Raiz - Esquerda - Direita</p>
                    </div>
                  </button>
                  
                  <button
                    onClick={() => onTraversal('inorder')}
                    disabled={isAnimating || nodeCount === 0}
                    className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-[#282828] transition-colors text-left disabled:opacity-50"
                  >
                    <div className="w-10 h-10 rounded-md bg-[#282828] flex items-center justify-center">
                      <ArrowDownUp className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-white text-sm">Em-ordem</p>
                      <p className="text-xs text-[#B3B3B3]">Esquerda - Raiz - Direita</p>
                    </div>
                  </button>
                  
                  <button
                    onClick={() => onTraversal('postorder')}
                    disabled={isAnimating || nodeCount === 0}
                    className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-[#282828] transition-colors text-left disabled:opacity-50"
                  >
                    <div className="w-10 h-10 rounded-md bg-[#282828] flex items-center justify-center">
                      <GitBranch className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-white text-sm">Pós-ordem</p>
                      <p className="text-xs text-[#B3B3B3]">Esquerda - Direita - Raiz</p>
                    </div>
                  </button>
                </div>

                <button
                  onClick={onClearHighlights}
                  disabled={isAnimating}
                  className="w-full flex items-center justify-center gap-2 py-2 rounded-full bg-transparent border border-[#535353] text-[#B3B3B3] text-xs font-semibold hover:text-white hover:border-white transition-colors mt-2"
                >
                  <RotateCcw className="w-3 h-3" />
                  Limpar Destaques
                </button>
              </div>

              {/* Traversal Progress */}
              {traversalOrder.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-white px-2">Progresso</h3>
                  <div className="p-3 rounded-lg bg-[#282828]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-[#B3B3B3]">Visitados</span>
                      <span className="text-sm font-bold text-[#1ED760]">
                        {Math.min(currentTraversalIndex + 1, traversalOrder.length)} / {traversalOrder.length}
                      </span>
                    </div>
                    <div className="h-1 bg-[#535353] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#1ED760] rounded-full transition-all duration-300"
                        style={{ 
                          width: `${((currentTraversalIndex + 1) / traversalOrder.length) * 100}%` 
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>
      </div>
    </aside>
  )
}
