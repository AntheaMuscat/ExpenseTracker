import {
  IonAlert,
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonPage,
  IonTitle,
  IonToggle,
  IonToolbar,
  InputCustomEvent,
} from '@ionic/react';
import React, { useState } from 'react';
import { announcePreferencesChange, readName, usePreferences } from '../theme/usePreferences';
import './Home.css';

const Preferences: React.FC = () => {
  const { themeColor } = usePreferences();
  const [name, setName] = useState<string>(readName);
  const [confirmClear, setConfirmClear] = useState(false);
  const isPurple = themeColor === 'tertiary';

  const handleNameChange = (event: InputCustomEvent) => {
    const newName = event.detail.value ?? '';
    setName(newName);
    localStorage.setItem('name', JSON.stringify(newName));
    announcePreferencesChange();
  };

  const toggleTheme = () => {
    const nextPurple = !isPurple;
    localStorage.setItem('themeToggle', JSON.stringify(nextPurple));
    localStorage.setItem('themeColor', JSON.stringify(nextPurple ? 'tertiary' : 'medium'));
    announcePreferencesChange();
  };

  const clearExpenses = () => {
    localStorage.setItem('expansesArray', JSON.stringify([]));
    // reload so every page starts from the empty list
    window.location.reload();
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color={themeColor}>
          <IonTitle>Preferences</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonList inset>
          <IonListHeader>
            <IonLabel>You</IonLabel>
          </IonListHeader>
          <IonItem>
            <IonInput
              label="Your name"
              labelPlacement="stacked"
              placeholder="Shown under your expenses"
              value={name}
              onIonInput={handleNameChange}
            />
          </IonItem>
        </IonList>

        <IonList inset>
          <IonListHeader>
            <IonLabel>Appearance</IonLabel>
          </IonListHeader>
          <IonItem>
            <IonToggle checked={isPurple} onIonChange={toggleTheme}>
              <IonLabel>
                Purple theme
                <IonNote color="medium" className="pref-note">
                  {isPurple ? 'On' : 'Off: using grey'}
                </IonNote>
              </IonLabel>
            </IonToggle>
          </IonItem>
        </IonList>

        <IonList inset>
          <IonListHeader>
            <IonLabel>Data</IonLabel>
          </IonListHeader>
          <IonItem lines="none">
            <IonLabel className="ion-text-wrap">
              <p>Expenses are saved on this device only.</p>
            </IonLabel>
          </IonItem>
          <IonButton expand="block" color="danger" fill="outline" className="ion-margin" onClick={() => setConfirmClear(true)}>
            Clear all expenses
          </IonButton>
        </IonList>

        <IonAlert
          isOpen={confirmClear}
          onDidDismiss={() => setConfirmClear(false)}
          header="Clear all expenses?"
          message="This deletes every expense on this device. It can't be undone."
          buttons={[
            { text: 'Cancel', role: 'cancel' },
            { text: 'Clear all', role: 'destructive', handler: clearExpenses },
          ]}
        />
      </IonContent>
    </IonPage>
  );
};

export default Preferences;
