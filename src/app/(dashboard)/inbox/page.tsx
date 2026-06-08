"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Send, Phone, Mail, Search, Check, CheckCheck, MessageSquare } from "lucide-react"
import { formatDateTime, formatTime } from "@/lib/utils"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface Conversation {
  id: string
  subject: string | null
  status: string
  customer: { id: string; name: string; phone: string | null; email: string | null }
  messages: { id: string; content: string; sender: string; createdAt: string }[]
  _count: { messages: number }
}

interface Message {
  id: string
  content: string
  sender: string
  status: string
  createdAt: string
}

const statusColors: Record<string, string> = {
  open: "bg-green-500",
  closed: "bg-gray-400",
  pending: "bg-yellow-500",
}

export default function InboxPage() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const initialLoadDone = useRef(false)

  const loadConversations = useCallback(() => {
    fetch("/api/conversations")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setConversations((prev) => {
            if (!initialLoadDone.current && data.length > 0) {
              initialLoadDone.current = true
              return data
            }
            return data
          })
          if (!initialLoadDone.current && data.length > 0) {
            setSelectedConv(data[0])
          }
        }
      })
      .catch(() => setConversations([]))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  useEffect(() => {
    if (selectedConv) {
      fetch(`/api/messages?conversationId=${selectedConv.id}`)
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data)) setMessages(data)
        })
        .catch(() => setMessages([]))
    }
  }, [selectedConv])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!newMessage.trim() || !selectedConv) return

    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: selectedConv.id, content: newMessage }),
    })

    if (res.ok) {
      const msg = await res.json()
      setMessages((prev) => [...prev, msg])
      setNewMessage("")
      loadConversations()
    } else {
      toast.error("Failed to send message")
    }
  }

  const getInitials = (name: string) =>
    name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)

  const filteredConversations = conversations.filter((c) =>
    c.customer.name.toLowerCase().includes(search.toLowerCase()) ||
    c.customer.phone?.includes(search)
  )

  return (
    <div className="h-full flex overflow-hidden">
      {/* Contact List */}
        <div className="w-80 lg:w-96 border-r bg-card flex flex-col shrink-0">
        <div className="p-3 border-b bg-card sticky top-0 z-10">
          <h2 className="font-semibold text-base mb-3">Chats</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search conversations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 bg-muted/50 border-0"
            />
          </div>
        </div>
        <ScrollArea className="flex-1">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <div className="h-12 w-12 rounded-full bg-muted shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-muted rounded w-3/4" />
                    <div className="h-2 bg-muted rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-6 text-center">
              <MessageSquare className="h-10 w-10 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground font-medium">No conversations</p>
              <p className="text-xs text-muted-foreground/70 mt-1">Create a customer to start chatting</p>
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const lastMsg = conv.messages[0]
              return (
                <div
                  key={conv.id}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3.5 cursor-pointer transition-all duration-150 border-b border-border/50",
                    selectedConv?.id === conv.id ? "bg-primary/5 border-l-2 border-l-primary" : "hover:bg-accent/50 border-l-2 border-l-transparent"
                  )}
                  onClick={() => setSelectedConv(conv)}
                >
                  <Avatar className="h-12 w-12 ring-2 ring-background shrink-0">
                    <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary text-sm font-semibold">
                      {getInitials(conv.customer.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm truncate">{conv.customer.name}</span>
                      {lastMsg && (
                        <span className="text-[11px] text-muted-foreground shrink-0 ml-2">
                          {formatTime(lastMsg.createdAt)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-0.5">
                      <p className="text-xs text-muted-foreground/80 truncate">
                        {lastMsg?.content || "No messages yet"}
                      </p>
                      {conv._count.messages > 0 && (
                        <Badge
                          variant="default"
                          className="text-[10px] rounded-full h-5 min-w-[20px] px-1.5 flex items-center justify-center ml-2 shrink-0 font-medium"
                        >
                          {conv._count.messages}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </ScrollArea>
      </div>

      {/* Conversation Panel */}
      <div className="flex-1 flex flex-col bg-[#efeae2] dark:bg-[#0b141a]">
        {selectedConv ? (
          <>
            {/* Header */}
            <div className="px-4 py-3 border-b bg-card/95 backdrop-blur-md flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {getInitials(selectedConv.customer.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-medium text-sm">{selectedConv.customer.name}</h3>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className={cn(
                      "w-2 h-2 rounded-full inline-block",
                      statusColors[selectedConv.status] || "bg-gray-400"
                    )} />
                    {selectedConv.status}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {selectedConv.customer.phone && (
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                    <Phone className="h-4 w-4" />
                  </Button>
                )}
                {selectedConv.customer.email && (
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 px-4 py-3">
              <div className="space-y-1 max-w-3xl mx-auto">
                {messages.length === 0 && (
                  <div className="text-center text-sm text-muted-foreground py-8">
                    No messages yet. Start a conversation.
                  </div>
                )}
                {messages.map((msg) => {
                  const isBusiness = msg.sender === "business"
                  return (
                    <div key={msg.id} className={cn("flex", isBusiness ? "justify-end" : "justify-start")}>
                      <div
                        className={cn(
                          "max-w-[75%] rounded-lg px-3 py-2 text-sm shadow-sm",
                          isBusiness
                            ? "bg-[#d9fdd3] dark:bg-[#005c4b] rounded-br-sm"
                            : "bg-white dark:bg-[#202c33] rounded-bl-sm"
                        )}
                      >
                        <span className="whitespace-pre-wrap">{msg.content}</span>
                        <div className={cn(
                          "flex items-center justify-end gap-1 mt-0.5",
                          isBusiness ? "text-[#667781] dark:text-[#aebac1]" : "text-[#667781] dark:text-[#aebac1]"
                        )}>
                          <span className="text-[10px]">{formatTime(msg.createdAt)}</span>
                          {isBusiness && (
                            msg.status === "read" ? (
                              <CheckCheck className="h-3 w-3 text-blue-500" />
                            ) : (
                              <Check className="h-3 w-3" />
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Input */}
            <form onSubmit={handleSend} className="px-4 py-3 bg-card/95 backdrop-blur-md border-t shrink-0">
              <div className="flex items-center gap-2 max-w-3xl mx-auto">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 bg-muted/50 border-0 h-11 rounded-lg"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!newMessage.trim()}
                  className="h-11 w-11 rounded-full shrink-0"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="h-8 w-8 text-muted-foreground/50" />
              </div>
              <p className="text-sm font-medium">Select a conversation</p>
              <p className="text-xs mt-1">Choose from your existing chats to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
