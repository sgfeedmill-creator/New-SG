import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { auth, db, logOut, seedInitialDataIfEmpty } from './firebase';
import type { Transaction } from './types';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { SummaryDashboard } from './components/SummaryDashboard';
import { HomeView } from './components/HomeView';
import { AddTransactionView } from './components/AddTransactionView';
import { SettingsView } from './components/SettingsView';
import { AddTransactionModal } from './components/AddTransactionModal';
import { AuthModal } from './components/AuthModal';
import { exportTransactionsToCSV } from './utils/formatters';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('summary');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Listen to Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Listen to Firestore Transactions in Real-time
  useEffect(() => {
    const colRef = collection(db, 'transactions');
    const q = query(colRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          // Attempt automatic seeding if empty
          seedInitialDataIfEmpty();
        } else {
          const items: Transaction[] = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...(doc.data() as Omit<Transaction, 'id'>),
          }));
          setTransactions(items);
        }
        setLoading(false);
      },
      (error) => {
        console.error('Firestore subscription error:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleExport = () => {
    exportTransactionsToCSV(transactions);
  };

  const handleLogout = async () => {
    await logOut();
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#E0E0E0] flex font-sans">
      {/* Fixed Left Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="pl-64 sm:pl-72 flex-1 flex flex-col min-h-screen bg-[#0A0A0B]">
        {/* Fixed Top Header */}
        <Header
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onExport={handleExport}
          currentUser={currentUser}
          onOpenAuth={() => setIsAuthModalOpen(true)}
        />

        {/* Scrollable Main Content */}
        <main className="pt-20 px-4 sm:px-8 pb-12 flex-1 max-w-[1440px] w-full">
          {activeTab === 'summary' && (
            <SummaryDashboard
              transactions={transactions}
              onOpenAddModal={() => setIsAddModalOpen(true)}
              onNavigateToCategoryDetails={(cat) => {
                setSearchQuery(cat);
                setActiveTab('home');
              }}
            />
          )}

          {activeTab === 'home' && (
            <HomeView
              transactions={transactions}
              onOpenAddModal={() => setIsAddModalOpen(true)}
              searchQuery={searchQuery}
            />
          )}

          {activeTab === 'add-transaction' && (
            <AddTransactionView
              currentUser={currentUser}
              onSuccessNavigate={() => setActiveTab('summary')}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              currentUser={currentUser}
              onOpenAuth={() => setIsAuthModalOpen(true)}
              onLogout={handleLogout}
              transactions={transactions}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <AddTransactionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        currentUser={currentUser}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={(user) => setCurrentUser(user)}
      />
    </div>
  );
}
