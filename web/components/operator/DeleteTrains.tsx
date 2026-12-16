"use client"

import { useRouter } from "next/navigation"
import { MoreHorizontal } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { deleteTrainAction } from "@/lib/actions/train"

export default function DeleteTrains({ trainId }: { trainId: string }) {
  const router = useRouter()

  async function handleDelete() {
    const toastId = toast.loading("Deleting train...")
    try {
      await deleteTrainAction(trainId)
      toast.success("Train deleted successfully!", { id: toastId })
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete train", {
        id: toastId,
      })
    }
  }

  return (
    <AlertDialog>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon" aria-label="Train actions" />}
        >
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>View details</DropdownMenuItem>
          <DropdownMenuItem>Update train</DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            nativeButton
            render={<AlertDialogTrigger className="w-full" />}
          >
            Delete train
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this train?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This train will be permanently deleted.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogCancel variant="destructive" onClick={handleDelete}>
            Delete
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}