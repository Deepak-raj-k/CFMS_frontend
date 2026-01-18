import React, { useState } from 'react';
import { CreditCard, Check, ArrowUpRight, Download } from 'lucide-react';
import PageContainer from '../components/layout/PageContainer';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import { cn } from '../utils/cn';

const MySubscription = () => {
    // Mock Data
    const currentPlan = {
        name: 'Professional',
        price: 799,
        interval: 'month',
        status: 'Active',
        renewalDate: '2024-02-15',
        features: ['Unlimited Voice Agents', '10,000 Call Minutes', 'Advanced Analytics'],
        usage: {
            agents: { used: 12, limit: 20 },
            minutes: { used: 4500, limit: 10000 }
        }
    };

    const availablePlans = [
        {
            id: 1,
            name: 'Starter',
            price: 299,
            features: ['5 Voice Agents', '1,000 Call Minutes', 'Basic Analytics'],
            buttonText: 'Downgrade',
            current: false
        },
        {
            id: 2,
            name: 'Professional',
            price: 799,
            features: ['Unlimited Voice Agents', '10,000 Call Minutes', 'Advanced Analytics'],
            buttonText: 'Current Plan',
            current: true,
            popular: true
        },
        {
            id: 3,
            name: 'Enterprise',
            price: 'Custom',
            features: ['Dedicated Infrastructure', 'Unlimited Minutes', 'SLA Guarantee'],
            buttonText: 'Contact Sales',
            current: false
        }
    ];

    const billingHistory = [
        { id: 'INV-001', date: 'Jan 15, 2024', amount: '$799.00', status: 'Paid' },
        { id: 'INV-002', date: 'Dec 15, 2023', amount: '$799.00', status: 'Paid' },
        { id: 'INV-003', date: 'Nov 15, 2023', amount: '$299.00', status: 'Paid' }
    ];

    return (
        <PageContainer title="My Subscription" subtitle="Manage your plan and billing details">
            
            {/* Top Section: Omni-view of current status */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                
                {/* Current Plan Card */}
                <Card className="lg:col-span-2 bg-[#0F172A] text-white border-none shadow-xl relative overflow-hidden p-0">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-primary)] rounded-full blur-[100px] opacity-20 -mr-16 -mt-16 pointer-events-none"></div>
                    
                    <div className="p-8 pb-0 relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
                        <div>
                            <span className="inline-block px-3 py-1 rounded-full bg-[var(--color-primary)]/20 text-[#C7D2FE] text-xs font-semibold uppercase tracking-wider mb-3 border border-[var(--color-primary)]/30">
                                Current Plan
                            </span>
                            <h2 className="text-3xl font-bold mb-1">{currentPlan.name} Plan</h2>
                            <p className="text-slate-400">Next billing date: <span className="text-white font-medium">{currentPlan.renewalDate}</span></p>
                        </div>
                        <div className="text-left md:text-right">
                             <div className="text-4xl font-bold tracking-tight mb-1">${currentPlan.price}<span className="text-lg text-slate-400 font-medium">/mo</span></div>
                             <button className="text-[#C7D2FE] hover:text-white text-sm font-medium flex items-center gap-1 transition-colors">
                                Manage Billing <ArrowUpRight className="w-4 h-4" />
                             </button>
                        </div>
                    </div>

                    {/* Usage Bars */}
                    <div className="p-8 pt-0 relative z-10">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-6 rounded-2xl bg-white/5 border border-white/10">
                            <div>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-slate-300">Voice Agents</span>
                                    <span className="text-white font-medium">{currentPlan.usage.agents.used} / {currentPlan.usage.agents.limit}</span>
                                </div>
                                <div className="h-2 w-full bg-slate-700/50 rounded-full overflow-hidden">
                                    <div className="h-full bg-[var(--color-primary)] rounded-full" style={{ width: '60%' }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-slate-300">Call Minutes</span>
                                    <span className="text-white font-medium">{currentPlan.usage.minutes.used.toLocaleString()} / {currentPlan.usage.minutes.limit.toLocaleString()}</span>
                                </div>
                                <div className="h-2 w-full bg-slate-700/50 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: '45%' }}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Quick Actions / Payment Method */}
                <Card className="flex flex-col justify-between shadow-sm border-[var(--color-border)]">
                    <div>
                        <h3 className="font-bold text-lg text-[var(--color-text-primary)] mb-6 flex items-center gap-2">
                            <CreditCard className="w-5 h-5 text-gray-400" /> Payment Method
                        </h3>
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-8 rounded bg-gray-100 border border-[var(--color-border)] flex items-center justify-center">
                                {/* Visa Icon Placeholder */}
                                <div className="text-[10px] font-bold text-gray-400 italic">VISA</div>
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-[var(--color-text-primary)]">•••• •••• •••• 4242</p>
                                <p className="text-xs text-[var(--color-text-secondary)]">Expires 12/26</p>
                            </div>
                        </div>
                    </div>
                    <Button variant="outline" className="w-full justify-center">Update Payment Method</Button>
                </Card>
            </div>

            {/* Available Plans */}
            <div className="mb-12">
                <h3 className="text-xl font-bold text-[var(--color-text-primary)] mb-6">Available Plans</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {availablePlans.map((plan) => (
                        <Card 
                            key={plan.id} 
                            className={cn(
                                "flex flex-col transition-all duration-300 border-[var(--color-border)]",
                                plan.current 
                                    ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5 ring-1 ring-[var(--color-primary)]/20 shadow-sm" 
                                    : "hover:shadow-lg hover:-translate-y-1"
                            )}
                        >
                            <div className="mb-4">
                                <h4 className="font-bold text-lg text-[var(--color-text-primary)]">{plan.name}</h4>
                                <div className="mt-2 text-[var(--color-text-primary)]">
                                    <span className="text-3xl font-bold">{typeof plan.price === 'number' ? `$${plan.price}` : plan.price}</span>
                                    {typeof plan.price === 'number' && <span className="text-[var(--color-text-secondary)] text-sm">/mo</span>}
                                </div>
                            </div>
                            
                            <ul className="space-y-3 mb-8 flex-1">
                                {plan.features.map((feature, idx) => (
                                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[var(--color-text-secondary)]">
                                        <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                                        {feature}
                                    </li>
                                ))}
                            </ul>

                            <Button 
                                disabled={plan.current}
                                variant={plan.current ? "primary" : "outline"}
                                className={cn("w-full", plan.current && "opacity-90 cursor-default")}
                            >
                                {plan.buttonText}
                            </Button>
                        </Card>
                    ))}
                </div>
            </div>

            {/* Billing History */}
            <div>
                <h3 className="text-xl font-bold text-[var(--color-text-primary)] mb-6">Billing History</h3>
                <Card className="p-0 overflow-hidden border-[var(--color-border)] shadow-sm">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-[var(--color-background)] hover:bg-[var(--color-background)]">
                                <TableHead>Invoice</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Download</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {billingHistory.map((invoice) => (
                                <TableRow key={invoice.id} className="hover:bg-gray-50">
                                    <TableCell className="font-medium">{invoice.id}</TableCell>
                                    <TableCell className="text-[var(--color-text-secondary)]">{invoice.date}</TableCell>
                                    <TableCell className="text-[var(--color-text-secondary)]">{invoice.amount}</TableCell>
                                    <TableCell>
                                        <Badge variant="success">
                                            {invoice.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-[var(--color-primary)]">
                                            <Download className="w-4 h-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Card>
            </div>

        </PageContainer>
    );
};

export default MySubscription;
