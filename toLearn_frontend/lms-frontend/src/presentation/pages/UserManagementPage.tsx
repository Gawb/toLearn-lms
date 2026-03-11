import { useState } from "react";
import { useUserManagementViewModel } from '@presentation/hooks/useUserManagementViewModel';
import type { User } from '@domain/models/User';
import Modal from '@presentation/components/Modal';
import { useLanguage } from '@presentation/context/LanguageContext';
import { Shield, User as UserIcon, GraduationCap, Edit, Trash2, Eye } from "lucide-react";

const UserManagementPage = () => {
    const { t } = useLanguage();
    const { users, loading, error, handleChangeRole, handleDeleteUser } = useUserManagementViewModel();
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [modalState, setModalState] = useState<{ isOpen: boolean; type: 'delete' | null; targetId?: string }>({ isOpen: false, type: null });
    const [newRole, setNewRole] = useState("student");

    const openEditModal = (user: User) => {
        setSelectedUser(user);
        setNewRole(user.role);
        setIsEditModalOpen(true);
    };

    const closeEditModal = () => {
        setSelectedUser(null);
        setIsEditModalOpen(false);
    };

    const handleConfirmRoleChange = async () => {
        if (selectedUser && newRole !== selectedUser.role) {
            const success = await handleChangeRole(selectedUser.id, newRole);
            if (success) {
                closeEditModal();
            }
        } else {
            closeEditModal();
        }
    };

    const handleDeleteClick = (id: string) => {
        setModalState({ isOpen: true, type: 'delete', targetId: id });
    };

    const handleConfirmDelete = async () => {
        if (modalState.targetId) {
            await handleDeleteUser(modalState.targetId);
        }
        setModalState({ isOpen: false, type: null });
    };

    if (loading) return <div className="text-center p-10 text-gray-400 animate-pulse">{t.COMMON.LOADING}</div>;
    if (error) return <div className="text-center p-10 text-red-500">{error}</div>;

    const getRoleBadge = (role: string) => {
        const normalizedRole = role?.toLowerCase() || "";
        switch (normalizedRole) {
            case 'admin':
                return (
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-500/10 text-purple-400 border border-purple-500/30 shadow-[0_0_10px_rgba(168,85,247,0.2)]">
                        <Shield size={12} /> {normalizedRole.toUpperCase()}
                    </span>
                );
            case 'teacher':
                return (
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30">
                        <GraduationCap size={12} /> {normalizedRole.toUpperCase()}
                    </span>
                );
            case 'reviewer':
                return (
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-orange-500/10 text-orange-400 border border-orange-500/30">
                        <Eye size={12} /> {normalizedRole.toUpperCase()}
                    </span>
                );
            default:
                return (
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-500/10 text-green-400 border border-green-500/30">
                        <UserIcon size={12} /> STUDENT
                    </span>
                );
        }
    };

    return (
        <div className="container mx-auto p-6">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <UsersIcon /> {t.USER_MGMT.TITLE}
                    </h1>
                    <p className="text-gray-400 mt-1">{t.USER_MGMT.DESCRIPTION}</p>
                </div>
                <div className="bg-background-card px-4 py-2 rounded-lg border border-background-border text-sm text-gray-400">
                    {t.COMMON.TOTAL}: <span className="text-white font-bold">{users.length}</span> {t.COMMON.USERS}
                </div>
            </div>

            <div className="bg-background-card/80 backdrop-blur-sm rounded-2xl shadow-xl border border-background-border overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-900/50 text-gray-400 uppercase text-xs font-semibold tracking-wider">
                        <tr>
                            <th className="px-6 py-5 border-b border-gray-800">{t.USER_MGMT.TABLE_NAME}</th>
                            <th className="px-6 py-5 border-b border-gray-800">{t.USER_MGMT.TABLE_EMAIL}</th>
                            <th className="px-6 py-5 border-b border-gray-800">{t.USER_MGMT.TABLE_ROLE}</th>
                            <th className="px-6 py-5 border-b border-gray-800 text-right">{t.COMMON.ACTIONS}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                        {users.map((user) => (
                            <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-gray-700 to-gray-600 flex items-center justify-center font-bold text-white shadow-inner">
                                            {user.firstName ? user.firstName.charAt(0).toUpperCase() : 'U'}
                                        </div>
                                        <span className="font-semibold text-white">{user.firstName} {user.lastName}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-gray-400 font-mono text-sm">{user.email}</td>
                                <td className="px-6 py-4">
                                    {getRoleBadge(user.role)}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => openEditModal(user)}
                                            className="p-2 text-blue-400 hover:text-white hover:bg-blue-500 rounded transition duration-200"
                                            title="Editar Rol"
                                            aria-label="Editar Rol"
                                        >
                                            <Edit size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteClick(user.id)}
                                            className="p-2 text-red-400 hover:text-white hover:bg-red-500 rounded transition duration-200"
                                            title="Eliminar Usuario"
                                            aria-label="Eliminar Usuario"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal de Edición */}
            <Modal
                isOpen={isEditModalOpen}
                onClose={closeEditModal}
                title={t.USER_MGMT.EDIT_ROLE_TITLE}
                onConfirm={handleConfirmRoleChange}
                confirmText={t.COMMON.SAVE_CHANGES}
            >
                <div>
                    <p className="mb-4 text-gray-400 text-sm">{t.USER_MGMT.USER_LABEL} <span className="text-white font-bold">{selectedUser ? `${selectedUser.firstName} ${selectedUser.lastName}` : ''}</span></p>
                    <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-700">
                        <label className="block text-sm font-medium text-gray-400 mb-3">{t.USER_MGMT.NEW_ROLE_LABEL}</label>
                        <div className="flex flex-col gap-2">
                            {['student', 'teacher', 'admin', 'reviewer'].map(role => (
                                <label key={role} className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${newRole === role ? 'bg-primary/20 border-primary text-white' : 'border-transparent hover:bg-gray-800 text-gray-400'}`}>
                                    <input
                                        type="radio"
                                        name="role"
                                        value={role}
                                        checked={newRole === role}
                                        onChange={(e) => setNewRole(e.target.value)}
                                        className="hidden"
                                    />
                                    <div className="flex items-center gap-3">
                                        {role === 'admin' ? <Shield size={16} /> : role === 'teacher' ? <GraduationCap size={16} /> : role === 'reviewer' ? <Eye size={16} /> : <UserIcon size={16} />}
                                        <span className="capitalize">
                                            {role === 'student' ? t.COMMON.ROLES.STUDENT :
                                                role === 'teacher' ? t.COMMON.ROLES.TEACHER :
                                                    role === 'admin' ? t.COMMON.ROLES.ADMIN :
                                                        t.COMMON.ROLES.REVIEWER}
                                        </span>
                                    </div>
                                    {newRole === role && <div className="ml-auto w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(59,130,246,0.8)]" />}
                                </label>
                            ))}
                        </div>
                    </div>
                </div>
            </Modal>

            <Modal
                isOpen={modalState.isOpen}
                onClose={() => setModalState({ isOpen: false, type: null })}
                onConfirm={handleConfirmDelete}
                title={t.USER_MGMT.DELETE_USER_TITLE}
                message={t.USER_MGMT.DELETE_USER_MSG}
                confirmText={t.COMMON.DELETE}
                type="danger"
            />
        </div>
    );
};

// Helper component for the title icon
const UsersIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
        <circle cx="9" cy="7" r="4"></circle>
        <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
    </svg>
);

export default UserManagementPage;
