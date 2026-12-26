"use client";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { Fuel, ReceiptText, Shirt, ShoppingBasket } from "lucide-react";
import { SubmitHandler, useForm, useWatch } from "react-hook-form";
import {
  createPurchaseByDay,
  PurchasesTypeData,
} from "@/app/actions/purchases/purchasesAction";
import { toast } from "sonner";
import { defaultValuesPurchase, PurchaseType, schemaPurchase } from "./schema";
import { useEffect, useMemo, useState } from "react";
import FormWrapperWithDate from "@/components/wrapper/FormWrapper";
import FieldForm from "@/components/input/FieldForm";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSwipeable } from "react-swipeable";
import { useRouter } from "next/navigation";

export default function PagePurchases({
  data,
  day,
  month,
  year,
  urlsFoto,
}: {
  data?: PurchasesTypeData["days"][number];
  day?: number;
  month: number;
  year: number;
  urlsFoto?: string[] | null | undefined;
}) {
  const router = useRouter();

  const form = useForm<PurchaseType>({
    resolver: zodResolver(schemaPurchase),
    defaultValues: defaultValuesPurchase,
  });

  const [purchase = 0, fuel = 0, payment = 0] = useWatch({
    control: form.control,
    name: ["purchase", "fuel", "payment"],
  });

  const total = useMemo(
    () => Number(purchase) + Number(fuel) + Number(payment),
    [purchase, fuel, payment],
  );

  const onSubmit: SubmitHandler<PurchaseType> = async (data) => {
    try {
      await createPurchaseByDay({
        day: data.date.getDate(),
        month: data.date.getMonth() + 1,
        year: data.date.getFullYear(),
        purchase: data.purchase,
        fuel: data.fuel,
        cleaning: data.cleaning,
        payment: data.payment,
      });

      toast.success("Данные сохранены", {
        description: `${data.date.getDate()}.${data.date.getMonth() + 1}.${data.date.getFullYear()} = ${total}`,
      });
    } catch (error) {
      toast.error("Ошибка загрузки фото");
    }

    form.reset();
  };
  useEffect(() => {
    if (!data || !day || !month || !year) return;

    form.reset({
      date: new Date(year, month - 1, day),
      purchase: data.purchase,
      fuel: data.fuel,
      cleaning: data.cleaning,
      payment: data.payment,
    });
  }, [data, day, month, year, form]);

  const handlers = useSwipeable({
    onSwipedRight: () => router.back(),
    delta: 50,
  });

  return (
    <FormWrapperWithDate onSubmit={onSubmit} form={form}>
      <FieldSet className="flex flex-1  justify-center" {...handlers}>
        <FieldGroup>
          <FieldForm
            icon={<ShoppingBasket className="w-5 h-5" />}
            label="оплата"
            fieldName="payment"
          />
          <FieldForm
            icon={<ReceiptText className="w-5 h-5" />}
            label="закупка"
            fieldName="purchase"
          />
          <FieldForm
            icon={<Fuel className="w-5 h-5" />}
            label="топливо"
            fieldName="fuel"
          />
          {day && (
            <FieldForm
              icon={<Shirt className="w-5 h-5" />}
              label="мойка авто"
              fieldName="cleaning"
            />
          )}

          <div className="flex items-center justify-end px-3  font-bold text-blue-500">
            {total}
          </div>
        </FieldGroup>
      </FieldSet>
    </FormWrapperWithDate>
  );
}
