
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { TreeNode } from '@/lib/tree-types'
import { getTotalNodes } from '@/lib/tree-algorithms'

interface DeleteNodeDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  node: TreeNode | null
}

export function DeleteNodeDialog({
  isOpen,
  onClose,
  onConfirm,
  node
}: DeleteNodeDialogProps) {
  if (!node) return null

  const subtreeSize = getTotalNodes(node)
  const hasChildren = node.children.length > 0

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            <p>
              Você está prestes a excluir o nó <strong>&quot;{node.name}&quot;</strong>.
            </p>
            {hasChildren && (
              <p className="text-destructive">
                ⚠️ Atenção: Este nó possui {subtreeSize - 1} filho(s). 
                Todos os nós filhos também serão removidos.
              </p>
            )}
            <p className="text-muted-foreground text-sm">
              Esta ação não pode ser desfeita (apenas localmente, os dados originais da API não são afetados).
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Excluir {hasChildren ? `(${subtreeSize} nós)` : ''}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
