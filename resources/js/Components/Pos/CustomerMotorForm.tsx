import { Mechanic, TransactionType } from '@/types/models';
import { Bike, ShoppingBag, Wrench } from 'lucide-react';

interface CustomerMotorFormProps {
    transactionType: TransactionType;
    onTransactionTypeChange: (type: TransactionType) => void;
    mechanicId: string;
    onMechanicIdChange: (id: string) => void;
    vehiclePlate: string;
    onVehiclePlateChange: (val: string) => void;
    vehicleModel: string;
    onVehicleModelChange: (val: string) => void;
    customerName: string;
    onCustomerNameChange: (val: string) => void;
    customerPhone: string;
    onCustomerPhoneChange: (val: string) => void;
    mechanics: Mechanic[];
}

export default function CustomerMotorForm({
    transactionType,
    onTransactionTypeChange,
    mechanicId,
    onMechanicIdChange,
    vehiclePlate,
    onVehiclePlateChange,
    vehicleModel,
    onVehicleModelChange,
    customerName,
    onCustomerNameChange,
    customerPhone,
    onCustomerPhoneChange,
    mechanics,
}: CustomerMotorFormProps) {
    return (
        <div className="space-y-2.5 border-b border-[#232834] p-3.5">
            {/* Toggle Tipe Transaksi */}
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#232834] bg-[#0E1117] p-1">
                <button
                    type="button"
                    onClick={() => onTransactionTypeChange('service')}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                        transactionType === 'service'
                            ? 'bg-[#E11D2E] text-white shadow-sm'
                            : 'text-[#94A3B8] hover:text-white'
                    }`}
                >
                    <Wrench className="h-3.5 w-3.5" />
                    Servis &amp; Pasang
                </button>
                <button
                    type="button"
                    onClick={() => onTransactionTypeChange('part_only')}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                        transactionType === 'part_only'
                            ? 'bg-[#E11D2E] text-white shadow-sm'
                            : 'text-[#94A3B8] hover:text-white'
                    }`}
                >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Beli Part / Oli Saja
                </button>
            </div>

            {/* Motor & Mekanik (compact 2-col grid) */}
            <div className="grid grid-cols-2 gap-2">
                {transactionType === 'service' && (
                    <>
                        <div className="relative">
                            <Bike className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
                            <input
                                type="text"
                                value={vehiclePlate}
                                onChange={(e) =>
                                    onVehiclePlateChange(
                                        e.target.value.toUpperCase(),
                                    )
                                }
                                placeholder="Plat (opsional)"
                                className="w-full rounded-lg border-[#232834] bg-[#1C212B] py-1.5 pl-8 text-xs uppercase text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                            />
                        </div>
                        <input
                            type="text"
                            value={vehicleModel}
                            onChange={(e) =>
                                onVehicleModelChange(e.target.value)
                            }
                            placeholder="Tipe Motor (Vario 150)"
                            className="w-full rounded-lg border-[#232834] bg-[#1C212B] py-1.5 text-xs text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                        />
                    </>
                )}

                <input
                    type="text"
                    value={customerName}
                    onChange={(e) => onCustomerNameChange(e.target.value)}
                    placeholder="Nama Pelanggan"
                    className="w-full rounded-lg border-[#232834] bg-[#1C212B] py-1.5 text-xs text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                />

                <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => onCustomerPhoneChange(e.target.value)}
                    placeholder="No. WA (08xx)"
                    className="w-full rounded-lg border-[#232834] bg-[#1C212B] py-1.5 text-xs text-[#F8FAFC] placeholder-slate-500 focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                />

                {transactionType === 'service' && (
                    <div className="col-span-2">
                        <select
                            value={mechanicId}
                            onChange={(e) => onMechanicIdChange(e.target.value)}
                            className="w-full rounded-lg border-[#232834] bg-[#1C212B] py-1.5 text-xs text-[#F8FAFC] focus:border-[#E11D2E] focus:ring-[#E11D2E]"
                        >
                            <option value="">
                                -- Pilih Mekanik (Opsional) --
                            </option>
                            {mechanics.map((m) => (
                                <option key={m.id} value={m.id}>
                                    Mekanik: {m.name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>
        </div>
    );
}
