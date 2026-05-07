import { TreeNode, TraversalResult, SearchResult } from './tree-types'

// Pre-order traversal: Root -> Left -> Right
export function preorderTraversal(node: TreeNode | null): TraversalResult {
  const order: string[] = []
  const visitedNodes: TreeNode[] = []

  function traverse(n: TreeNode | null) {
    if (!n) return
    order.push(n.id)
    visitedNodes.push(n)
    for (const child of n.children) {
      traverse(child)
    }
  }

  traverse(node)
  return { order, visitedNodes }
}

// In-order traversal: Left -> Root -> Right (for binary trees, we adapt for n-ary)
export function inorderTraversal(node: TreeNode | null): TraversalResult {
  const order: string[] = []
  const visitedNodes: TreeNode[] = []

  function traverse(n: TreeNode | null) {
    if (!n) return
    const mid = Math.floor(n.children.length / 2)
    
    // Visit left children
    for (let i = 0; i < mid; i++) {
      traverse(n.children[i])
    }
    
    // Visit root
    order.push(n.id)
    visitedNodes.push(n)
    
    // Visit right children
    for (let i = mid; i < n.children.length; i++) {
      traverse(n.children[i])
    }
  }

  traverse(node)
  return { order, visitedNodes }
}

// Post-order traversal: Left -> Right -> Root
export function postorderTraversal(node: TreeNode | null): TraversalResult {
  const order: string[] = []
  const visitedNodes: TreeNode[] = []

  function traverse(n: TreeNode | null) {
    if (!n) return
    for (const child of n.children) {
      traverse(child)
    }
    order.push(n.id)
    visitedNodes.push(n)
  }

  traverse(node)
  return { order, visitedNodes }
}

// Depth-First Search
export function dfsSearch(root: TreeNode | null, targetName: string): SearchResult {
  const path: string[] = []

  function search(node: TreeNode | null, currentPath: string[]): TreeNode | null {
    if (!node) return null
    
    currentPath.push(node.id)
    
    if (node.name.toLowerCase().includes(targetName.toLowerCase())) {
      path.push(...currentPath)
      return node
    }
    
    for (const child of node.children) {
      const result = search(child, [...currentPath])
      if (result) {
        path.push(...currentPath.filter(p => !path.includes(p)))
        return result
      }
    }
    
    return null
  }

  const found = search(root, [])
  return {
    found: !!found,
    node: found || undefined,
    path
  }
}

// Breadth-First Search
export function bfsSearch(root: TreeNode | null, targetName: string): SearchResult {
  if (!root) return { found: false, path: [] }
  
  const queue: { node: TreeNode; path: string[] }[] = [{ node: root, path: [root.id] }]
  
  while (queue.length > 0) {
    const { node, path } = queue.shift()!
    
    if (node.name.toLowerCase().includes(targetName.toLowerCase())) {
      return { found: true, node, path }
    }
    
    for (const child of node.children) {
      queue.push({ node: child, path: [...path, child.id] })
    }
  }
  
  return { found: false, path: [] }
}

// Calculate tree height
export function calculateHeight(node: TreeNode | null): number {
  if (!node) return 0
  if (node.children.length === 0) return 1
  
  let maxChildHeight = 0
  for (const child of node.children) {
    const childHeight = calculateHeight(child)
    if (childHeight > maxChildHeight) {
      maxChildHeight = childHeight
    }
  }
  
  return maxChildHeight + 1
}

// Calculate node degree (number of children)
export function calculateDegree(node: TreeNode): number {
  return node.children.length
}

// Get total node count
export function getTotalNodes(node: TreeNode | null): number {
  if (!node) return 0
  let count = 1
  for (const child of node.children) {
    count += getTotalNodes(child)
  }
  return count
}

// Find node by ID
export function findNodeById(root: TreeNode | null, id: string): TreeNode | null {
  if (!root) return null
  if (root.id === id) return root
  
  for (const child of root.children) {
    const found = findNodeById(child, id)
    if (found) return found
  }
  
  return null
}

// Deep clone a tree
export function cloneTree(node: TreeNode): TreeNode {
  return {
    ...node,
    children: node.children.map(child => cloneTree(child))
  }
}

// Insert a node as a child of a target node
export function insertNode(
  root: TreeNode,
  parentId: string,
  newNode: TreeNode
): TreeNode {
  const cloned = cloneTree(root)
  
  function insert(node: TreeNode): boolean {
    if (node.id === parentId) {
      newNode.parentId = parentId
      node.children.push(newNode)
      return true
    }
    
    for (const child of node.children) {
      if (insert(child)) return true
    }
    
    return false
  }
  
  insert(cloned)
  return cloned
}

// Delete a node (and its subtree) from the tree
export function deleteNode(root: TreeNode, nodeId: string): TreeNode | null {
  if (root.id === nodeId) return null
  
  const cloned = cloneTree(root)
  
  function remove(node: TreeNode): boolean {
    const index = node.children.findIndex(child => child.id === nodeId)
    if (index !== -1) {
      node.children.splice(index, 1)
      return true
    }
    
    for (const child of node.children) {
      if (remove(child)) return true
    }
    
    return false
  }
  
  remove(cloned)
  return cloned
}

// Search all nodes matching a query (returns array of matches)
export function searchAllNodes(root: TreeNode | null, query: string, limit: number = 10): TreeNode[] {
  if (!root || !query.trim()) return []
  
  const results: TreeNode[] = []
  const queryLower = query.toLowerCase()
  
  function search(node: TreeNode) {
    if (results.length >= limit) return
    
    if (node.name.toLowerCase().includes(queryLower)) {
      results.push(node)
    }
    
    for (const child of node.children) {
      if (results.length >= limit) return
      search(child)
    }
  }
  
  search(root)
  return results
}

// Get path from root to a specific node
export function getPathToNode(root: TreeNode | null, nodeId: string): string[] {
  if (!root) return []
  
  function findPath(node: TreeNode, path: string[]): string[] | null {
    path.push(node.id)
    
    if (node.id === nodeId) return path
    
    for (const child of node.children) {
      const result = findPath(child, [...path])
      if (result) return result
    }
    
    return null
  }
  
  return findPath(root, []) || []
}
