import {
  IonAlert,
  IonButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonNote,
  IonPage,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { add, trashOutline, walletOutline } from 'ionicons/icons';
import React, { useMemo, useRef, useState } from 'react';
import { usePreferences } from '../theme/usePreferences';
import './Home.css';

export type Expense = {
  id: string;
  title: string;
  amount: number | null;
  date: string; // ISO date, '' for expenses saved by older versions
};

const STORAGE_KEY = 'expansesArray';

const euro = new Intl.NumberFormat('en-MT', { style: 'currency', currency: 'EUR' });

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// Loads saved expenses. Older versions saved plain strings, which become
// expenses without an amount.
const loadExpenses = (): Expense[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown[] = stored ? JSON.parse(stored) : [];
    return parsed.map((entry) =>
      typeof entry === 'string'
        ? { id: newId(), title: entry, amount: null, date: '' }
        : (entry as Expense)
    );
  } catch {
    return [];
  }
};

const formatDate = (iso: string) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

const Expenses: React.FC = () => {
  const { name, themeColor } = usePreferences();
  const [expenses, setExpenses] = useState<Expense[]>(loadExpenses);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const listRef = useRef<HTMLIonListElement>(null);

  const save = (next: Expense[]) => {
    setExpenses(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const total = useMemo(() => expenses.reduce((sum, e) => sum + (e.amount ?? 0), 0), [expenses]);

  const thisMonth = useMemo(() => {
    const now = new Date();
    return expenses
      .filter((e) => {
        if (!e.date) return false;
        const d = new Date(e.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((sum, e) => sum + (e.amount ?? 0), 0);
  }, [expenses]);

  const addExpense = () => {
    if (!title.trim()) {
      setAlertMessage('Enter what the expense was for.');
      return;
    }
    let value: number | null = null;
    if (amount.trim()) {
      value = Number(amount.replace(',', '.'));
      if (!Number.isFinite(value) || value < 0) {
        setAlertMessage('Enter the amount as a number, for example 12.50.');
        return;
      }
      value = Math.round(value * 100) / 100;
    }
    // newest first
    save([{ id: newId(), title: title.trim(), amount: value, date: new Date().toISOString() }, ...expenses]);
    setTitle('');
    setAmount('');
  };

  const deleteExpense = (id: string) => {
    save(expenses.filter((e) => e.id !== id));
    listRef.current?.closeSlidingItems();
  };

  const onEnter = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') addExpense();
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color={themeColor}>
          <IonTitle>Expenses</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonCard color={themeColor} className="summary-card">
          <IonCardContent>
            <p className="summary-label">Total spent</p>
            <p className="summary-total">{euro.format(total)}</p>
            <div className="summary-row">
              <span>
                {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}
              </span>
              <span>This month: {euro.format(thisMonth)}</span>
            </div>
          </IonCardContent>
        </IonCard>

        {expenses.length === 0 ? (
          <div className="empty-state">
            <IonIcon icon={walletOutline} aria-hidden="true" />
            <h2>No expenses yet</h2>
            <p>Add your first one below. You can add an amount too, to see your total.</p>
          </div>
        ) : (
          <IonList inset ref={listRef} className="expense-list">
            {expenses.map((expense) => (
              <IonItemSliding key={expense.id}>
                <IonItem>
                  <IonLabel>
                    <h2>{expense.title}</h2>
                    {expense.date && <p>{formatDate(expense.date)}</p>}
                  </IonLabel>
                  <IonText slot="end" className="expense-amount">
                    {expense.amount != null ? euro.format(expense.amount) : '—'}
                  </IonText>
                  <IonButton
                    slot="end"
                    fill="clear"
                    color="medium"
                    aria-label={`Delete ${expense.title}`}
                    onClick={() => deleteExpense(expense.id)}
                  >
                    <IonIcon slot="icon-only" icon={trashOutline} />
                  </IonButton>
                </IonItem>
                <IonItemOptions side="end" onIonSwipe={() => deleteExpense(expense.id)}>
                  <IonItemOption color="danger" expandable onClick={() => deleteExpense(expense.id)}>
                    Delete
                  </IonItemOption>
                </IonItemOptions>
              </IonItemSliding>
            ))}
          </IonList>
        )}
        {expenses.length > 0 && (
          <IonNote className="swipe-hint">Tip: swipe an expense to the left to delete it.</IonNote>
        )}
      </IonContent>

      <IonFooter>
        <IonToolbar className="add-bar">
          <div className="add-form">
            <IonInput
              aria-label="What was it for?"
              placeholder="What was it for?"
              value={title}
              onIonInput={(e) => setTitle(e.detail.value ?? '')}
              onKeyDown={onEnter}
              fill="outline"
              className="add-title"
            />
            <IonInput
              aria-label="Amount in euros"
              placeholder="€ 0.00"
              inputmode="decimal"
              value={amount}
              onIonInput={(e) => setAmount(e.detail.value ?? '')}
              onKeyDown={onEnter}
              fill="outline"
              className="add-amount"
            />
            <IonButton color={themeColor} onClick={addExpense} aria-label="Add expense" className="add-button">
              <IonIcon slot="start" icon={add} />
              Add
            </IonButton>
          </div>
          {name && (
            <p className="registered">
              Registered to <strong>{name}</strong>
            </p>
          )}
        </IonToolbar>
      </IonFooter>

      <IonAlert
        isOpen={alertMessage !== null}
        onDidDismiss={() => setAlertMessage(null)}
        header="Can't add that yet"
        message={alertMessage ?? ''}
        buttons={['OK']}
      />
    </IonPage>
  );
};

export default Expenses;
