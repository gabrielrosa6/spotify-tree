
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TreeNode } from '@/lib/tree-types'

interface InsertNodeDialogProps {
  isOpen: boolean
  onClose: () => void
  onInsert: (node: TreeNode) => void
  parentId: string
}

export function InsertNodeDialog({
  isOpen,
  onClose,
  onInsert,
  parentId
}: InsertNodeDialogProps) {
  const [name, setName] = useState('')
  const [type, setType] = useState<TreeNode['type']>('custom')

  const handleSubmit = () => {
    if (!name.trim()) return

    const newNode: TreeNode = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      name: name.trim(),
      type,
      data: {},
      children: [],
      parentId
    }

    onInsert(newNode)
    setName('')
    setType('custom')
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Inserir Novo Nó</DialogTitle>
          <DialogDescription>
            Adicione um novo nó filho à árvore. Este nó será inserido como filho do nó selecionado.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Nome do Nó</Label>
            <Input
              id="name"
              placeholder="Digite o nome do novo nó..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="type">Tipo do Nó</Label>
            <Select value={type} onValueChange={(v) => setType(v as TreeNode['type'])}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="artist">Artista</SelectItem>
                <SelectItem value="release-group">Álbum/EP</SelectItem>
                <SelectItem value="release">Lançamento</SelectItem>
                <SelectItem value="recording">Faixa</SelectItem>
                <SelectItem value="custom">Personalizado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={!name.trim()}>
            Inserir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
