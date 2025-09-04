import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/Table';
import { Rule } from '../types';
import { getRules, createRule, updateRule, deleteRule } from '../services/api';
import { Edit, PlusCircle, Trash2 } from './icons';
import RuleFormModal from './RuleFormModal';
import ConfirmationModal from './ConfirmationModal';

const RuleManagementPage: React.FC = () => {
    const [rules, setRules] = useState<Rule[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [selectedRule, setSelectedRule] = useState<Rule | null>(null);
    const [error, setError] = useState<string | null>(null);

    const fetchRulesData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await getRules();
            setRules(data);
        } catch (error) {
            console.error("Failed to fetch rules:", error);
            setError("Gagal memuat data aturan.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRulesData();
    }, [fetchRulesData]);

    const handleOpenFormModal = (rule: Rule | null = null) => {
        setSelectedRule(rule);
        setIsFormModalOpen(true);
    };

    const handleCloseFormModal = () => {
        setIsFormModalOpen(false);
        setSelectedRule(null);
    };

    const handleOpenConfirmModal = (rule: Rule) => {
        setSelectedRule(rule);
        setIsConfirmModalOpen(true);
    };

    const handleCloseConfirmModal = () => {
        setIsConfirmModalOpen(false);
        setSelectedRule(null);
        setError(null);
    };

    const handleSaveRule = async (ruleData: Omit<Rule, 'id'>) => {
        try {
            if (selectedRule) {
                await updateRule(selectedRule.id, ruleData);
            } else {
                await createRule(ruleData);
            }
            await fetchRulesData();
            handleCloseFormModal();
        } catch (error) {
            console.error("Failed to save rule:", error);
        }
    };

    const handleDeleteRule = async () => {
        if (selectedRule) {
            try {
                setError(null);
                await deleteRule(selectedRule.id);
                await fetchRulesData();
                handleCloseConfirmModal();
            } catch (error: any) {
                console.error("Failed to delete rule:", error);
                setError(error.message || "Gagal menghapus aturan.");
            }
        }
    };

    return (
        <>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Manajemen Data Rule Base</CardTitle>
                        <CardDescription>
                            Konfigurasikan aturan, batasan, dan kebijakan untuk peminjaman aset.
                        </CardDescription>
                    </div>
                    <Button onClick={() => handleOpenFormModal()}>
                        <PlusCircle className="w-4 h-4 mr-2" />
                        Tambah Aturan
                    </Button>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-10">Memuat data aturan...</div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Deskripsi Aturan</TableHead>
                                    <TableHead className="w-[120px] text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {rules.length > 0 ? (
                                    rules.map((rule) => (
                                        <TableRow key={rule.id}>
                                            <TableCell className="font-medium whitespace-pre-wrap">{rule.description}</TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="icon" onClick={() => handleOpenFormModal(rule)}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleOpenConfirmModal(rule)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={2} className="h-24 text-center">
                                            Tidak ada data aturan.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <RuleFormModal
                isOpen={isFormModalOpen}
                onClose={handleCloseFormModal}
                onSave={handleSaveRule}
                rule={selectedRule}
            />

            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={handleCloseConfirmModal}
                onConfirm={handleDeleteRule}
                title="Hapus Aturan"
                message={error ? error : `Anda yakin ingin menghapus aturan ini? Tindakan ini tidak dapat dibatalkan.`}
                isError={!!error}
            />
        </>
    );
};

export default RuleManagementPage;