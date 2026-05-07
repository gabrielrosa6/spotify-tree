
import { useState, useCallback, useEffect, useRef } from 'react'
import { TreeNode, TraversalResult, SearchResult, TraversalType } from '@/lib/tree-types'
import {
  preorderTraversal,
  inorderTraversal,
  postorderTraversal,
  dfsSearch,
  bfsSearch,
  calculateHeight,
  calculateDegree,
  getTotalNodes,
  insertNode,
  deleteNode,
  findNodeById,
  getPathToNode
} from '@/lib/tree-algorithms'

export function useTree(initialTree: TreeNode | null) {
  const [tree, setTree] = useState<TreeNode | null>(initialTree)
  const [selectedNode, setSelectedNode] = useState<TreeNode | null>(null)
  const [hoveredNode, setHoveredNode] = useState<TreeNode | null>(null)
  const [traversalResult, setTraversalResult] = useState<TraversalResult | null>(null)
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null)
  const [currentTraversalIndex, setCurrentTraversalIndex] = useState<number>(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playbackSpeed, setPlaybackSpeed] = useState(500) // ms per step

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimer = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }

  // Auto-advance when playing
  useEffect(() => {
    if (!isPlaying || !traversalResult) return
    if (currentTraversalIndex >= traversalResult.order.length - 1) {
      setIsPlaying(false)
      return
    }
    timeoutRef.current = setTimeout(() => {
      setCurrentTraversalIndex(i => i + 1)
    }, playbackSpeed)
    return () => clearTimer()
  }, [isPlaying, currentTraversalIndex, playbackSpeed, traversalResult])

  useEffect(() => () => clearTimer(), [])

  const runTraversal = useCallback((type: TraversalType) => {
    if (!tree) return
    let result: TraversalResult
    switch (type) {
      case 'preorder': result = preorderTraversal(tree); break
      case 'inorder': result = inorderTraversal(tree); break
      case 'postorder': result = postorderTraversal(tree); break
      default: result = preorderTraversal(tree)
    }
    setTraversalResult(result)
    setSearchResult(null)
    setCurrentTraversalIndex(-1)
    return result
  }, [tree])

  const animateTraversal = useCallback((type: TraversalType) => {
    const result = runTraversal(type)
    if (!result || result.order.length === 0) return
    setCurrentTraversalIndex(0)
    setIsPlaying(true)
  }, [runTraversal])

  const playPause = useCallback(() => {
    if (!traversalResult) return
    setIsPlaying(p => {
      // If at end, restart from beginning when pressing play
      if (!p && currentTraversalIndex >= traversalResult.order.length - 1) {
        setCurrentTraversalIndex(0)
      }
      return !p
    })
  }, [traversalResult, currentTraversalIndex])

  const stepForward = useCallback(() => {
    if (!traversalResult) return
    setIsPlaying(false)
    setCurrentTraversalIndex(i => Math.min(i + 1, traversalResult.order.length - 1))
  }, [traversalResult])

  const stepBackward = useCallback(() => {
    if (!traversalResult) return
    setIsPlaying(false)
    setCurrentTraversalIndex(i => Math.max(i - 1, 0))
  }, [traversalResult])

  const search = useCallback((query: string, method: 'dfs' | 'bfs' = 'dfs') => {
    if (!tree || !query.trim()) { setSearchResult(null); return null }
    const result = method === 'dfs' ? dfsSearch(tree, query) : bfsSearch(tree, query)
    setSearchResult(result)
    setTraversalResult(null)
    setCurrentTraversalIndex(-1)
    return result
  }, [tree])

  const searchById = useCallback((nodeId: string, method: 'dfs' | 'bfs' = 'dfs') => {
    if (!tree || !nodeId) { setSearchResult(null); return null }
    const node = findNodeById(tree, nodeId)
    if (!node) { setSearchResult({ found: false, path: [] }); return null }
    const path = getPathToNode(tree, nodeId)
    const result: SearchResult = { found: true, node, path }
    setSearchResult(result)
    setTraversalResult(null)
    setCurrentTraversalIndex(-1)
    return result
  }, [tree])

  const insert = useCallback((parentId: string, newNode: TreeNode) => {
    if (!tree) return false
    setTree(insertNode(tree, parentId, newNode))
    return true
  }, [tree])

  const remove = useCallback((nodeId: string) => {
    if (!tree) return false
    setTree(deleteNode(tree, nodeId))
    if (selectedNode?.id === nodeId) setSelectedNode(null)
    return true
  }, [tree, selectedNode])

  const selectNode = useCallback((node: TreeNode | null) => setSelectedNode(node), [])
  const hoverNode = useCallback((node: TreeNode | null) => setHoveredNode(node), [])
  const getHeight = useCallback(() => calculateHeight(tree), [tree])
  const getDegree = useCallback((node: TreeNode) => calculateDegree(node), [])
  const getNodeCount = useCallback(() => getTotalNodes(tree), [tree])
  const getPath = useCallback((nodeId: string) => tree ? getPathToNode(tree, nodeId) : [], [tree])
  const findNode = useCallback((nodeId: string) => tree ? findNodeById(tree, nodeId) : null, [tree])

  const resetTree = useCallback((newTree: TreeNode | null) => {
    setTree(newTree)
    setSelectedNode(null)
    setHoveredNode(null)
    setTraversalResult(null)
    setSearchResult(null)
    setCurrentTraversalIndex(-1)
    setIsPlaying(false)
  }, [])

  const clearHighlights = useCallback(() => {
    setTraversalResult(null)
    setSearchResult(null)
    setCurrentTraversalIndex(-1)
    setIsPlaying(false)
  }, [])

  return {
    tree,
    selectedNode,
    hoveredNode,
    traversalResult,
    searchResult,
    currentTraversalIndex,
    isAnimating: isPlaying,
    isPlaying,
    playbackSpeed,
    setPlaybackSpeed,
    playPause,
    stepForward,
    stepBackward,
    runTraversal,
    animateTraversal,
    search,
    searchById,
    insert,
    remove,
    selectNode,
    hoverNode,
    getHeight,
    getDegree,
    getNodeCount,
    getPath,
    findNode,
    resetTree,
    clearHighlights,
    setTree
  }
}
