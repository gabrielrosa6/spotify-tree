import { createFileRoute } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { useTree } from "@/hooks/use-tree";
import { TreeViewer } from "@/components/tree/tree-viewer";
import { ClassicTreeView } from "@/components/tree/classic-tree-view";
import { SpotifySidebar } from "@/components/tree/spotify-sidebar";
import { InsertNodeDialog } from "@/components/tree/insert-node-dialog";
import { DeleteNodeDialog } from "@/components/tree/delete-node-dialog";
import { TraversalControls } from "@/components/tree/traversal-controls";
import type { TreeNode, TraversalType } from "@/lib/tree-types";
import { buildArtistTree, createSampleTree } from "@/lib/musicbrainz-api";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { LayoutList, GitFork, ChevronLeft, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Visualizador de Árvores | MusicBrainz" },
      {
        name: "description",
        content:
          "Visualize estruturas de árvore hierárquicas com dados da API MusicBrainz. Execute caminhamentos, buscas e manipule nós em tempo real.",
      },
    ],
  }),
  component: TreeVisualizerPage,
});

function findNode(root: TreeNode, id: string): TreeNode | null {
  if (root.id === id) return root;
  for (const child of root.children) {
    const f = findNode(child, id);
    if (f) return f;
  }
  return null;
}

function TreeVisualizerPage() {
  const {
    tree,
    selectedNode,
    hoveredNode,
    traversalResult,
    searchResult,
    currentTraversalIndex,
    isAnimating,
    isPlaying,
    playbackSpeed,
    setPlaybackSpeed,
    playPause,
    stepForward,
    stepBackward,
    animateTraversal,
    search,
    searchById,
    insert,
    remove,
    selectNode,
    hoverNode,
    getHeight,
    getNodeCount,
    resetTree,
    clearHighlights,
  } = useTree(null);

  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "diagram">("list");
  const [insertDialogOpen, setInsertDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [parentIdForInsert, setParentIdForInsert] = useState<string>("");
  const [nodeToDelete, setNodeToDelete] = useState<TreeNode | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleLoadArtist = useCallback(
    async (artistName: string) => {
      setIsLoading(true);
      try {
        const artistTree = await buildArtistTree(artistName);
        if (artistTree) {
          resetTree(artistTree);
          toast.success(`Árvore carregada para "${artistName}"`, {
            description: `${getNodeCount()} nós encontrados`,
          });
        } else {
          toast.error("Artista não encontrado", {
            description: "Tente outro nome ou verifique a ortografia",
          });
        }
      } catch (error) {
        toast.error("Erro ao carregar dados", {
          description: "Tente novamente em alguns segundos",
        });
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    },
    [resetTree, getNodeCount],
  );

  const handleLoadSample = useCallback(() => {
    const sampleTree = createSampleTree();
    resetTree(sampleTree);
    toast.success("Árvore de exemplo carregada");
  }, [resetTree]);

  const handleSearch = useCallback(
    (query: string, method: "dfs" | "bfs") => {
      const result = search(query, method);
      if (result?.found) {
        toast.success("Nó encontrado!", {
          description: `"${result.node?.name}" encontrado usando ${method.toUpperCase()}`,
        });
      } else {
        toast.info("Nenhum resultado", {
          description: `Nenhum nó contém "${query}"`,
        });
      }
    },
    [search],
  );

  const handleSearchById = useCallback(
    (nodeId: string, method: "dfs" | "bfs") => {
      const result = searchById(nodeId, method);
      if (result?.found) {
        toast.success("Nó encontrado!", {
          description: `"${result.node?.name}" localizado usando ${method.toUpperCase()}`,
        });
      }
    },
    [searchById],
  );

  const handleTraversal = useCallback(
    (type: TraversalType) => {
      animateTraversal(type);
      const typeNames: Record<TraversalType, string> = {
        preorder: "Pré-ordem",
        inorder: "Em-ordem",
        postorder: "Pós-ordem",
        bfs: "BFS",
        dfs: "DFS",
      };
      toast.info(`Executando ${typeNames[type]}`, {
        description: "Observe a animação dos nós visitados",
      });
    },
    [animateTraversal],
  );

  const handleAddChild = useCallback((parentId: string) => {
    setParentIdForInsert(parentId);
    setInsertDialogOpen(true);
  }, []);

  const handleInsertNode = useCallback(
    (newNode: TreeNode) => {
      if (insert(parentIdForInsert, newNode)) {
        toast.success("Nó inserido", {
          description: `"${newNode.name}" adicionado com sucesso`,
        });
      }
    },
    [insert, parentIdForInsert],
  );

  const handleDeleteRequest = useCallback(
    (nodeId: string) => {
      const node = tree ? findNode(tree, nodeId) : null;
      if (node) {
        setNodeToDelete(node);
        setDeleteDialogOpen(true);
      }
    },
    [tree],
  );

  const handleConfirmDelete = useCallback(() => {
    if (nodeToDelete) {
      remove(nodeToDelete.id);
      toast.success("Nó removido", {
        description: `"${nodeToDelete.name}" foi excluído`,
      });
      setNodeToDelete(null);
      setDeleteDialogOpen(false);
    }
  }, [nodeToDelete, remove]);

  return (
    <div className="h-screen flex bg-background">
      <Toaster
        position="top-right"
        richColors
        toastOptions={{
          style: {
            background: "#282828",
            border: "1px solid #404040",
            color: "#FFFFFF",
          },
        }}
      />

      <SpotifySidebar
        onSearch={handleSearch}
        onSearchById={handleSearchById}
        onTraversal={handleTraversal}
        onLoadArtist={handleLoadArtist}
        onLoadSample={handleLoadSample}
        onClearHighlights={clearHighlights}
        selectedNode={selectedNode}
        treeHeight={getHeight()}
        nodeCount={getNodeCount()}
        isLoading={isLoading}
        isAnimating={isAnimating}
        traversalOrder={traversalResult?.order || []}
        currentTraversalIndex={currentTraversalIndex}
        searchPath={searchResult?.path || []}
        searchResultNode={searchResult?.node || null}
        tree={tree}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <main className="flex-1 flex flex-col overflow-hidden bg-gradient-to-b from-[#1a1a1a] to-[#121212]">
        <header className="flex items-center justify-between px-6 py-4 bg-[#121212]/80 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-2 rounded-full bg-black hover:bg-[#282828] transition-colors"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4 text-[#B3B3B3]" />
              ) : (
                <ChevronLeft className="w-4 h-4 text-[#B3B3B3]" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-1 bg-black rounded-full p-1">
            <button
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all ${
                viewMode === "list"
                  ? "bg-[#282828] text-white"
                  : "text-[#B3B3B3] hover:text-white"
              }`}
            >
              <LayoutList className="w-4 h-4" />
              Lista
            </button>
            <button
              onClick={() => setViewMode("diagram")}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all ${
                viewMode === "diagram"
                  ? "bg-[#282828] text-white"
                  : "text-[#B3B3B3] hover:text-white"
              }`}
            >
              <GitFork className="w-4 h-4" />
              Diagrama
            </button>
          </div>

          <div className="w-10" />
        </header>

        <div className="flex-1 overflow-hidden">
          {viewMode === "list" ? (
            <TreeViewer
              tree={tree}
              selectedNodeId={selectedNode?.id || null}
              hoveredNodeId={hoveredNode?.id || null}
              pathIds={searchResult?.path || []}
              traversalOrder={traversalResult?.order || []}
              currentTraversalIndex={currentTraversalIndex}
              searchResultId={searchResult?.node?.id || null}
              onSelectNode={selectNode}
              onHoverNode={hoverNode}
              onAddChild={handleAddChild}
              onDeleteNode={handleDeleteRequest}
            />
          ) : (
            <ClassicTreeView
              tree={tree}
              selectedNodeId={selectedNode?.id || null}
              hoveredNodeId={hoveredNode?.id || null}
              pathIds={searchResult?.path || []}
              traversalOrder={traversalResult?.order || []}
              currentTraversalIndex={currentTraversalIndex}
              searchResultId={searchResult?.node?.id || null}
              onSelectNode={selectNode}
              onHoverNode={hoverNode}
              onAddChild={handleAddChild}
              onDeleteNode={handleDeleteRequest}
            />
          )}
        </div>

        <footer className="px-6 py-3 bg-[#181818] border-t border-[#282828]">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-6 text-xs">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#1ED760]" />
                <span className="text-[#B3B3B3]">Artista</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#1DB954]" />
                <span className="text-[#B3B3B3]">Álbum/EP</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#B3B3B3]" />
                <span className="text-[#B3B3B3]">Lançamento</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#535353]" />
                <span className="text-[#B3B3B3]">Faixa</span>
              </span>
            </div>
            <div className="flex items-center gap-6 text-xs">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded border-2 border-[#1ED760]" />
                <span className="text-[#B3B3B3]">Selecionado</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded border-2 border-white animate-pulse" />
                <span className="text-[#B3B3B3]">Caminhamento</span>
              </span>
            </div>
          </div>
        </footer>
      </main>

      <TraversalControls
        isPlaying={isPlaying}
        currentIndex={currentTraversalIndex}
        total={traversalResult?.order.length || 0}
        speed={playbackSpeed}
        onPlayPause={playPause}
        onStepBack={stepBackward}
        onStepForward={stepForward}
        onSpeedChange={setPlaybackSpeed}
        onClose={clearHighlights}
      />

      <InsertNodeDialog
        isOpen={insertDialogOpen}
        onClose={() => setInsertDialogOpen(false)}
        onInsert={handleInsertNode}
        parentId={parentIdForInsert}
      />

      <DeleteNodeDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        node={nodeToDelete}
      />
    </div>
  );
}
