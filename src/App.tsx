import { useEffect } from 'react';
import { Redirect, Route, useHistory } from 'react-router-dom';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { ColorModeProvider } from '@chakra-ui/color-mode';
import { LanguageProvider } from './contexts/LanguageContext';
import { ProgressProvider } from './contexts/ProgressContext';
import { App as CapacitorApp } from '@capacitor/app';
import Home from './pages/Home';
import About from './pages/About';
import Settings from './pages/Settings';
import Statistics from './pages/Statistics';
import SelectCountry from './pages/SelectCountry';
import Czechia from './pages/countries/Czechia';
import Austria from './pages/countries/Austria';
import SignsListCZ from './pages/sign-list/SignsListCZ';
import SignsListAT from './pages/sign-list/SignsListAT';
import FlashCardsCZ from './pages/flash-cards/FlashCardsCZ';
import FlashCardsAT from './pages/flash-cards/FlashCardsAT';
import QuizCZ from './pages/quizes/QuizCZ';
import QuizAT from './pages/quizes/QuizAT';
import TrueFalseCZ from './pages/quizes/TrueFalseCZ';
import TrueFalseAT from './pages/quizes/TrueFalseAT';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/**
 * Ionic Dark Mode
 * -----------------------------------------------------
 * For more info, please see:
 * https://ionicframework.com/docs/theming/dark-mode
 */

/* import '@ionic/react/css/palettes/dark.always.css'; */
/* import '@ionic/react/css/palettes/dark.class.css'; */
import '@ionic/react/css/palettes/dark.system.css';

/* Theme variables */
import './theme/variables.css';

setupIonicReact();

const AppContent: React.FC = () => {
  const history = useHistory();

  useEffect(() => {
    // Handle hardware back button on mobile devices
    const backButtonListener = CapacitorApp.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) {
        history.goBack();
      } else {
        CapacitorApp.exitApp();
      }
    });

    return () => {
      backButtonListener.then((listener) => listener.remove());
    };
  }, [history]);

  return (
    <IonRouterOutlet>
      <Route exact path="/home">
        <Home />
      </Route>
      <Route exact path="/">
        <Redirect to="/home" push={false} />
      </Route>
      <Route path="/settings" component={Settings} />
      <Route path="/statistics" component={Statistics} />
      <Route path="/select-country" component={SelectCountry} />
      <Route path="/country/CZ/menu" component={Czechia} />
      <Route path="/country/AT/menu" component={Austria} />
      <Route path="/about" component={About} />
      <Route path="/country/CZ/signs-list" component={SignsListCZ} />
      <Route path="/country/CZ/learn" component={FlashCardsCZ} />
      <Route path="/country/CZ/quiz" component={QuizCZ} />
      <Route path="/country/CZ/true-false" component={TrueFalseCZ} />
      <Route path="/country/AT/signs-list" component={SignsListAT} />
      <Route path="/country/AT/learn" component={FlashCardsAT} />
      <Route path="/country/AT/quiz" component={QuizAT} />
      <Route path="/country/AT/true-false" component={TrueFalseAT} />
    </IonRouterOutlet>
  );
};

const App: React.FC = () => (
  <ChakraProvider value={defaultSystem}>
    <ColorModeProvider>
      <LanguageProvider>
        <ProgressProvider>
          <IonApp>
            <IonReactRouter>
              <AppContent />
            </IonReactRouter>
          </IonApp>
        </ProgressProvider>
      </LanguageProvider>
    </ColorModeProvider>
  </ChakraProvider>
);

export default App;