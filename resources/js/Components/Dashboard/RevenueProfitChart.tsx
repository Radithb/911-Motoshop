import { DailyTrendPoint } from '@/types/models';
import { formatRupiah } from '@/utils/currency';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

interface RevenueProfitChartProps {
    data: DailyTrendPoint[];
}

function formatCompactIdr(value: number): string {
    if (value >= 1_000_000) {
        return `${(value / 1_000_000).toFixed(1)}jt`;
    }
    if (value >= 1_000) {
        return `${Math.round(value / 1_000)}rb`;
    }
    return String(value);
}

export default function RevenueProfitChart({ data }: RevenueProfitChartProps) {
    return (
        <div className="rounded-2xl border border-[#232834] bg-[#13161C] p-5 shadow-sm">
            <div className="mb-4">
                <h3 className="text-sm font-bold text-[#F8FAFC]">
                    Tren Harian Omzet &amp; Laba Kotor
                </h3>
                <p className="text-xs text-[#94A3B8]">
                    Perbandingan omzet bersih vs estimasi laba kotor harian.
                </p>
            </div>

            {data.length === 0 ? (
                <div className="flex h-64 items-center justify-center text-sm text-[#94A3B8]">
                    Belum ada data grafik untuk rentang tanggal ini.
                </div>
            ) : (
                <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={data}
                            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#232834"
                            />
                            <XAxis
                                dataKey="label"
                                tick={{ fontSize: 11, fill: '#94A3B8' }}
                                axisLine={{ stroke: '#232834' }}
                                tickLine={{ stroke: '#232834' }}
                            />
                            <YAxis
                                tickFormatter={formatCompactIdr}
                                tick={{ fontSize: 11, fill: '#94A3B8' }}
                                axisLine={{ stroke: '#232834' }}
                                tickLine={{ stroke: '#232834' }}
                                width={48}
                            />
                            <Tooltip
                                cursor={{ fill: 'rgba(28, 33, 43, 0.6)' }}
                                formatter={(value, name) => [
                                    formatRupiah(Number(value ?? 0)),
                                    name === 'revenue'
                                        ? 'Omzet Bersih'
                                        : 'Laba Kotor',
                                ]}
                                contentStyle={{
                                    backgroundColor: '#0E1117',
                                    borderRadius: '0.75rem',
                                    border: '1px solid #232834',
                                    color: '#F8FAFC',
                                    fontSize: '12px',
                                }}
                                labelStyle={{
                                    color: '#F8FAFC',
                                    fontWeight: 700,
                                }}
                            />
                            <Legend
                                formatter={(value) =>
                                    value === 'revenue'
                                        ? 'Omzet Bersih'
                                        : 'Laba Kotor'
                                }
                                wrapperStyle={{
                                    fontSize: '12px',
                                    color: '#94A3B8',
                                }}
                            />
                            <Bar
                                dataKey="revenue"
                                name="revenue"
                                fill="#E11D2E"
                                radius={[4, 4, 0, 0]}
                            />
                            <Bar
                                dataKey="profit"
                                name="profit"
                                fill="#3B82F6"
                                radius={[4, 4, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
}
