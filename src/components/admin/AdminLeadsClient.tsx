"use client";

import { useEffect, useMemo, useState } from "react";
import { MailCheck, Phone, Save, Search, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Lead, LeadStatus } from "@/src/lib/catalog/types";

const statusLabels: Record<LeadStatus, string> = {
  new: "Новая",
  in_progress: "В работе",
  done: "Закрыта",
  archived: "Архив",
};

const statusClasses: Record<LeadStatus, string> = {
  new: "border-primary/30 bg-primary/10 text-primary",
  in_progress: "border-amber-200 bg-amber-100 text-amber-800",
  done: "border-emerald-200 bg-emerald-100 text-emerald-800",
  archived: "border-border bg-secondary text-muted-foreground",
};

export function AdminLeadsClient() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<LeadStatus>("new");
  const [managerComment, setManagerComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadLeads() {
    setLoading(true);
    const response = await fetch("/api/admin/leads", { cache: "no-store" });
    const data = (await response.json()) as { leads: Lead[] };
    setLeads(data.leads || []);
    setLoading(false);
  }

  useEffect(() => {
    loadLeads();
  }, []);

  const filteredLeads = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return leads;

    return leads.filter((lead) =>
      [
        lead.name,
        lead.phone,
        lead.businessType,
        lead.comment,
        lead.productTitle,
        lead.source,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(normalized)
    );
  }, [leads, query]);

  const selectedLead =
    leads.find((lead) => lead.id === selectedId) || filteredLeads[0] || null;

  useEffect(() => {
    if (!selectedLead) return;
    setSelectedId(selectedLead.id);
    setStatus(selectedLead.status);
    setManagerComment(selectedLead.managerComment || "");
  }, [selectedLead?.id]);

  async function saveLead() {
    if (!selectedLead) return;

    setSaving(true);
    setMessage("");

    const response = await fetch(`/api/admin/leads/${selectedLead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, managerComment }),
    });

    if (!response.ok) {
      const error = await response.json();
      setMessage(error.message || "Не удалось сохранить заявку.");
      setSaving(false);
      return;
    }

    const saved = (await response.json()) as Lead;
    setLeads((current) => current.map((lead) => (lead.id === saved.id ? saved : lead)));
    setMessage("Заявка сохранена.");
    setSaving(false);
  }

  async function deleteSelectedLead() {
    if (!selectedLead) return;
    const confirmed = window.confirm("Удалить эту заявку? Действие нельзя отменить.");
    if (!confirmed) return;

    setSaving(true);
    setMessage("");

    const response = await fetch(`/api/admin/leads/${selectedLead.id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const error = await response.json();
      setMessage(error.message || "Не удалось удалить заявку.");
      setSaving(false);
      return;
    }

    setLeads((current) => current.filter((lead) => lead.id !== selectedLead.id));
    setSelectedId(null);
    setMessage("");
    setSaving(false);
  }

  function selectLead(lead: Lead) {
    setSelectedId(lead.id);
    setStatus(lead.status);
    setManagerComment(lead.managerComment || "");
    setMessage("");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-foreground">Заявки</h1>
        <p className="text-sm text-muted-foreground">
          Здесь собираются заявки из форм сайта. Менеджер видит товар, контактные данные
          и может обновить статус обработки.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <Card className="h-fit border-border bg-card p-4">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Поиск по заявкам..."
              className="pl-9"
            />
          </div>

          <div className="flex max-h-[700px] flex-col gap-2 overflow-y-auto pr-1">
            {loading ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Загрузка...</p>
            ) : filteredLeads.length ? (
              filteredLeads.map((lead) => (
                <button
                  key={lead.id}
                  type="button"
                  onClick={() => selectLead(lead)}
                  className={`rounded-lg border p-3 text-left transition-colors ${
                    selectedLead?.id === lead.id
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:bg-secondary/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {lead.name}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">{lead.phone}</p>
                      {lead.productTitle && (
                        <p className="mt-2 line-clamp-2 text-xs text-foreground">
                          {lead.productTitle}
                        </p>
                      )}
                    </div>
                    <Badge variant="outline" className={statusClasses[lead.status]}>
                      {statusLabels[lead.status]}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {formatDate(lead.createdAt)}
                  </p>
                </button>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Заявок пока нет.
              </p>
            )}
          </div>
        </Card>

        <Card className="border-border bg-card p-5">
          {selectedLead ? (
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-semibold text-foreground">
                      {selectedLead.name}
                    </h2>
                    <Badge variant="outline" className={statusClasses[selectedLead.status]}>
                      {statusLabels[selectedLead.status]}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Заявка от {formatDate(selectedLead.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={deleteSelectedLead} disabled={saving}>
                    <Trash2 className="mr-2 size-4" />
                    Удалить
                  </Button>
                  <Button onClick={saveLead} disabled={saving}>
                    <Save className="mr-2 size-4" />
                    {saving ? "Сохранение..." : "Сохранить"}
                  </Button>
                </div>
              </div>

              {message && (
                <div className="rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm text-foreground">
                  {message}
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <InfoBlock label="Телефон">
                  <a
                    href={`tel:${selectedLead.phone}`}
                    className="inline-flex items-center gap-2 text-primary hover:underline"
                  >
                    <Phone className="size-4" />
                    {selectedLead.phone}
                  </a>
                </InfoBlock>
                <InfoBlock label="Тип бизнеса">
                  {selectedLead.businessType || "Не указан"}
                </InfoBlock>
                <InfoBlock label="Источник">{sourceLabel(selectedLead.source)}</InfoBlock>
                <InfoBlock label="Товар">
                  {selectedLead.productTitle || "Не привязан к товару"}
                </InfoBlock>
              </div>

              {selectedLead.comment && (
                <InfoBlock label="Комментарий клиента">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                    {selectedLead.comment}
                  </p>
                </InfoBlock>
              )}

              <div className="grid gap-4 md:grid-cols-[240px_1fr]">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-sm font-medium text-foreground">Статус</Label>
                  <Select value={status} onValueChange={(value) => setStatus(value as LeadStatus)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(statusLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-sm font-medium text-foreground">
                    Комментарий менеджера
                  </Label>
                  <Textarea
                    value={managerComment}
                    onChange={(event) => setManagerComment(event.target.value)}
                    rows={5}
                    placeholder="Например: перезвонить завтра, отправить КП, уточнить бюджет..."
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[360px] flex-col items-center justify-center gap-3 text-center">
              <MailCheck className="size-10 text-muted-foreground" />
              <div>
                <h2 className="text-lg font-semibold text-foreground">Заявок пока нет</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Новые обращения появятся здесь после отправки формы на сайте.
                </p>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function InfoBlock({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-secondary/30 p-3">
      <p className="mb-1 text-xs font-medium uppercase text-muted-foreground">{label}</p>
      <div className="text-sm text-foreground">{children}</div>
    </div>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function sourceLabel(source: string) {
  const labels: Record<string, string> = {
    site: "Форма сайта",
    "product-page": "Страница товара",
    "quick-view": "Быстрый просмотр",
  };

  return labels[source] || source;
}
