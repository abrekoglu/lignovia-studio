import type { ExternalVendorType } from "@/lib/types/database";

export type VendorContact = {
  name: string;
  phone: string;
};

/** Sabit tedarikçi rehberi — V2'de DB tablosuna taşınacak. */
export const VENDOR_CONTACTS: Record<ExternalVendorType, VendorContact> = {
  ebatci: { name: "Ebatçı", phone: "05321234567" },
  demirci: { name: "Demirci", phone: "05329876543" },
  boyaci: { name: "Boyacı", phone: "05327654321" },
};

export function getVendorContact(vendorType: ExternalVendorType): VendorContact {
  return VENDOR_CONTACTS[vendorType];
}
