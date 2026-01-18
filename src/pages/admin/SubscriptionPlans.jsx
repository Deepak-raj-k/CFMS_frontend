import React, { useState } from 'react';
import { Plus, Check, Edit2, Trash2 } from 'lucide-react';
import PageContainer from '../../components/layout/PageContainer';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../utils/cn';

const SubscriptionPlans = () => {
    const { success } = useToast();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [plans, setPlans] = useState([
        {
            id: 1,
            name: 'Starter',
            price: 299,
            currency: '$',
            interval: 'month',
            description: 'Essential features for small teams',
            features: ['5 Voice Agents', '1,000 Call Minutes', 'Basic Analytics', 'Email Support'],
            popular: false,
        },
        {
            id: 2,
            name: 'Professional',
            price: 799,
            currency: '$',
            interval: 'month',
            description: 'Advanced tools for scaling operations',
            features: ['Unlimited Voice Agents', '10,000 Call Minutes', 'Advanced Analytics', 'Priority Support', 'Custom Integrations'],
            popular: true,
        },
        {
            id: 3,
            name: 'Enterprise',
            price: 0, // Contact Sales
            currency: '',
            interval: '',
            description: 'Maximum power and control',
            features: ['Dedicated Infrastructure', 'Unlimited Minutes', 'SLA Guarantee', '24/7 Phone Support', 'On-premise Deployment'],
            popular: false,
            custom: true,
        }
    ]);

    const [editingPlan, setEditingPlan] = useState(null);
    const [formData, setFormData] = useState({ 
        name: '', 
        price: '', 
        features: '' // string with newlines
    });

    const handleEdit = (plan) => {
        setEditingPlan(plan);
        setFormData({
            name: plan.name,
            price: plan.price,
            features: plan.features.join('\n')
        });
        setIsModalOpen(true);
    };

    const handleCreate = () => {
        setEditingPlan(null);
        setFormData({ name: '', price: '', features: '' });
        setIsModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const featureList = formData.features.split('\n').filter(f => f.trim() !== '');
        
        if (editingPlan) {
            // Update
            setPlans(plans.map(p => p.id === editingPlan.id ? { 
                ...p, 
                name: formData.name, 
                price: parseFloat(formData.price), 
                features: featureList 
            } : p));
            success('Plan updated successfully');
        } else {
            // Create
            const newPlan = {
                id: Date.now(),
                name: formData.name,
                price: parseFloat(formData.price),
                currency: '$',
                interval: 'month',
                description: 'New custom plan',
                features: featureList,
                color: 'blue'
            };
            setPlans([...plans, newPlan]);
            success('Plan created successfully');
        }
        setIsModalOpen(false);
    };

    return (
        <PageContainer 
            title="Subscription Plans" 
            subtitle="Manage pricing tiers and feature sets"
            action={
                <Button onClick={handleCreate} className="gap-2">
                    <Plus className="w-4 h-4" /> Create New Plan
                </Button>
            }
        >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {plans.map((plan) => (
                    <Card 
                        key={plan.id} 
                        className={cn(
                            "relative flex flex-col p-8 transition-all duration-300 hover:shadow-xl group border-[var(--color-border)]",
                            plan.popular && "border-[var(--color-primary)] ring-4 ring-[var(--color-primary)]/10 shadow-lg"
                        )}
                    >
                        {plan.popular && (
                            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                                <span className="bg-[var(--color-primary)] text-white text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full shadow-md">
                                    Most Popular
                                </span>
                            </div>
                        )}

                        <div className="mb-6">
                            <h3 className={cn("text-lg font-bold mb-2 text-[var(--color-text-primary)]")}>{plan.name}</h3>
                            <p className="text-[var(--color-text-secondary)] text-sm leading-relaxed">{plan.description}</p>
                        </div>

                        <div className="mb-8 p-4 bg-[var(--color-background)] rounded-2xl flex items-baseline justify-center gap-1 border border-[var(--color-border)]">
                            {plan.custom ? (
                                <span className="text-2xl font-bold text-[var(--color-text-primary)]">Contact Sales</span>
                            ) : (
                                <>
                                    <span className="text-4xl font-extrabold text-[var(--color-text-primary)] tracking-tight">{plan.currency}{plan.price}</span>
                                    <span className="text-[var(--color-text-secondary)] font-medium">/{plan.interval}</span>
                                </>
                            )}
                        </div>

                        <div className="flex-1 space-y-4 mb-8">
                            {plan.features.map((feature, idx) => (
                                <div key={idx} className="flex items-start gap-3">
                                    <div className="mt-1 p-0.5 rounded-full bg-green-100 text-green-600 shrink-0">
                                        <Check className="w-3 h-3" />
                                    </div>
                                    <span className="text-sm text-[var(--color-text-secondary)]">{feature}</span>
                                </div>
                            ))}
                        </div>

                        <div className="flex items-center gap-3 pt-6 border-t border-[var(--color-border)]">
                             <Button 
                                variant="outline"
                                onClick={() => handleEdit(plan)}
                                className="flex-1 gap-2"
                             >
                                <Edit2 className="w-4 h-4" /> Edit
                             </Button>
                             {!plan.custom && (
                                <Button variant="ghost" className="text-gray-400 hover:text-red-500 hover:bg-red-50">
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                             )}
                        </div>
                    </Card>
                ))}

                {/* Empty State / Add New Card */}
                <button 
                    onClick={handleCreate}
                    className="flex flex-col items-center justify-center p-8 rounded-3xl border-2 border-dashed border-[var(--color-border)] text-gray-400 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-primary)]/5 transition-all duration-300 min-h-[400px] group"
                >
                    <div className="w-16 h-16 rounded-full bg-[var(--color-background)] group-hover:bg-white flex items-center justify-center mb-4 transition-colors border border-[var(--color-border)]">
                        <Plus className="w-8 h-8" />
                    </div>
                    <span className="font-semibold">Add New Plan</span>
                </button>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingPlan ? "Edit Plan" : "Create New Plan"}
                size="md"
            >
                <form onSubmit={handleSubmit} className="space-y-6">
                    <Input
                        label="Plan Name"
                        required
                        placeholder="e.g. Startup"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                    <div className="grid grid-cols-2 gap-6">
                         <Input
                            label="Monthly Price ($)"
                            type="number"
                            required
                            placeholder="0.00"
                            value={formData.price}
                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        />
                         <div>
                            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">Billing Interval</label>
                            <select disabled className="w-full px-4 py-2 bg-[var(--color-background)] text-gray-400 border border-[var(--color-border)] rounded-lg focus:outline-none cursor-not-allowed">
                                <option>Monthly</option>
                            </select>
                        </div>
                    </div>
                   
                    <div>
                        <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">Features (One per line)</label>
                        <textarea
                            rows={5}
                            required
                            className="flex w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50"
                            placeholder="Unlimited Users&#10;24/7 Support&#10;Advanced Analytics"
                            value={formData.features}
                            onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                        />
                    </div>
                    
                    <div className="flex justify-end gap-3 pt-6 border-t border-[var(--color-border)]">
                        <Button
                            type="button"
                            variant="ghost" 
                            onClick={() => setIsModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit">
                            {editingPlan ? 'Update Plan' : 'Create Plan'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </PageContainer>
    );
};

export default SubscriptionPlans;
