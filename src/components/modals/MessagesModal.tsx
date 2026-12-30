import { useState } from "react";
import { Check, Inbox, MailOpen, RefreshCw, Trash2 } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { useToast } from "@/context/ToastContext";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export function MessagesModal() {
  const {
    isMessagesOpen,
    setIsMessagesOpen,
    data,
    markMessageRead,
    deleteMessage,
    refreshMessages,
    authMode,
  } = usePortfolio();
  const toast = useToast();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshMessages();
    } catch (err) {
      toast.error("Could not refresh messages", err instanceof Error ? err.message : undefined);
    } finally {
      setRefreshing(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMessage(id);
      toast.success("Message deleted");
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : undefined);
    }
  };

  const handleToggleRead = async (id: string, current: boolean) => {
    try {
      await markMessageRead(id, !current);
    } catch (err) {
      toast.error("Update failed", err instanceof Error ? err.message : undefined);
    }
  };

  return (
    <Dialog open={isMessagesOpen} onOpenChange={setIsMessagesOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <DialogTitle className="flex items-center gap-2">
                <Inbox className="h-5 w-5 text-cyan" />
                Private Contact Messages
              </DialogTitle>
              <DialogDescription className="mt-1">
                Only visible to you as the authenticated owner.
              </DialogDescription>
            </div>
            {authMode === "supabase" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={refreshing}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
                Refresh
              </Button>
            )}
          </div>
        </DialogHeader>

        {data.contactMessages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center">
            <MailOpen className="h-10 w-10 text-cyan/50 mx-auto mb-3" />
            <p className="text-sm font-medium">No messages yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Submissions from your portfolio contact form will appear here securely.
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            {data.contactMessages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-2xl border p-4 transition-colors ${
                  msg.is_read
                    ? "border-border/70 bg-background/40"
                    : "border-cyan/40 bg-cyan/5"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{msg.full_name}</span>
                      {!msg.is_read && <Badge className="text-[10px] py-0 px-2">New</Badge>}
                    </div>
                    <a
                      href={`mailto:${msg.email}`}
                      className="text-xs font-mono text-cyan hover:underline"
                    >
                      {msg.email}
                    </a>
                  </div>
                  <span className="text-[11px] text-muted-foreground font-mono">
                    {formatDate(msg.created_at)}
                  </span>
                </div>

                <p className="text-sm font-medium mb-1">{msg.subject}</p>
                <p className="text-xs text-muted-foreground whitespace-pre-line leading-relaxed">
                  {msg.message}
                </p>

                <div className="mt-3 pt-2.5 border-t border-border/50 flex items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleRead(msg.id, msg.is_read)}
                  >
                    <Check className="h-3.5 w-3.5" />
                    {msg.is_read ? "Mark Unread" : "Mark Read"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-rose-400 hover:bg-rose-500/10 hover:text-rose-400"
                    onClick={() => handleDelete(msg.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
