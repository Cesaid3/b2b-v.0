"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const businessTypes = [
  "Ресторан / Кафе",
  "Супермаркет / Магазин",
  "Столовая / Кейтеринг",
  "Пекарня / Кондитерская",
  "Отель / Гостиница",
  "Производство",
  "Другое",
];

interface ContactFormProps {
  productId?: number;
  productTitle?: string;
  source?: string;
}

export function ContactForm({ productId, productTitle, source = "site" }: ContactFormProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    businessType: "",
    comment: "",
  });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) return;

    setLoading(true);
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...formData,
        productId,
        productTitle,
        source,
      }),
    });

    if (response.ok) {
      toast({
        title: "Заявка отправлена",
        description: "Менеджер свяжется с вами в ближайшее время.",
      });
      setFormData({ name: "", phone: "", businessType: "", comment: "" });
    } else {
      toast({
        title: "Не удалось отправить заявку",
        description: "Проверьте данные и попробуйте еще раз.",
      });
    }

    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="contact-name" className="text-sm font-medium text-foreground">
          Имя *
        </label>
        <Input
          id="contact-name"
          placeholder="Ваше имя"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="contact-phone" className="text-sm font-medium text-foreground">
          Телефон *
        </label>
        <Input
          id="contact-phone"
          type="tel"
          placeholder="+7 (___) ___-__-__"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          required
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-foreground">Тип бизнеса</label>
        <Select
          value={formData.businessType}
          onValueChange={(value) =>
            setFormData({ ...formData, businessType: value })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Выберите тип бизнеса" />
          </SelectTrigger>
          <SelectContent>
            {businessTypes.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="contact-comment" className="text-sm font-medium text-foreground">
          Комментарий
        </label>
        <Textarea
          id="contact-comment"
          placeholder="Опишите, какое оборудование вас интересует..."
          rows={3}
          value={formData.comment}
          onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
        />
      </div>
      <Button
        type="submit"
        disabled={loading}
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
      >
        {loading ? "Отправка..." : "Отправить заявку"}
      </Button>
    </form>
  );
}
