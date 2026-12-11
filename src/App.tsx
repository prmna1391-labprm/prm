/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppShell } from './components/AppShell';
import { AppProvider, useApp } from './context/AppContext';
import { GlossaryScreen } from './screens/GlossaryScreen';
import { HomeScreen } from './screens/HomeScreen';
import { LessonScreen } from './screens/LessonScreen';
import { LibraryScreen } from './screens/LibraryScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { QuizScreen } from './screens/QuizScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';

const MainRouter: React.FC = () => {
  const { screen } = useApp();
  const [quizTimerSeconds, setQuizTimerSeconds] = useState(299);

  if (screen === 'welcome') {
    return <WelcomeScreen />;
  }

  return (
    <AppShell quizTimerSeconds={screen === 'quiz' ? quizTimerSeconds : null}>
      {screen === 'home' && <HomeScreen />}
      {screen === 'lesson' && <LessonScreen />}
      {screen === 'glossary' && <GlossaryScreen />}
      {screen === 'quiz' && (
        <QuizScreen timerSeconds={quizTimerSeconds} setTimerSeconds={setQuizTimerSeconds} />
      )}
      {screen === 'library' && <LibraryScreen />}
      {screen === 'profile' && <ProfileScreen />}
    </AppShell>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainRouter />
    </AppProvider>
  );
}
