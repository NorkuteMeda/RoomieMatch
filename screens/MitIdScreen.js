import { StatusBar } from 'expo-status-bar';
import { Text, View, ActivityIndicator, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';

import TextInputComponent from '../components/TextInputComponent';
import ButtonComponent from '../components/ButtonComponent';
import { GlobalStyle, Farver } from '../styles/GlobalStyle';

// SIMULERET MitID-logi. 
// Skærmen har tre trin, som skifter med state: 1 = bruger-ID, 2 = godkend i appen, 3 = færdig.
export default function MitIdScreen({ navigation }) {
  const [trin, setTrin] = useState(1);
  const [brugerId, setBrugerId] = useState('');

  // Trin 2: lader som om brugeren godkender i MitID-appen. Efter 3 sekunder går vi til trin 3.
  // clearTimeout i cleanup, så timeren stopper, hvis man forlader skærmen før tid.
  useEffect(() => {
    if (trin !== 2) return;
    const timer = setTimeout(() => setTrin(3), 3000);
    return () => clearTimeout(timer);
  }, [trin]);

  const fortsaet = () => {
    if (!brugerId.trim()) {
      Alert.alert('Du mangler at skrive dit bruger-ID');
      return;
    }
    setTrin(2);
  };

  // Går tilbage til Verify-skærmen og fortæller at MitID er godkendt. Verify gemmer det i Firebase.
  const faerdig = () => {
    navigation.popTo('Verify', { mitIdGodkendt: true }, { merge: true });
  };

  return (
    <View style={GlobalStyle.menuContainer}>
      {/* IKKE rigtig MITID */}
      <Text style={GlobalStyle.mitIdDemo}>MitID</Text>

      {trin === 1 && (
        <>
          <Text style={GlobalStyle.verifyTitle}>Log på med MitID</Text>
          <Text style={GlobalStyle.verifyText}>Skriv dit bruger-ID for at fortsætte.</Text>
          <TextInputComponent label="Bruger-ID" hint="Fx OleElskerKage123" value={brugerId} onChangeText={setBrugerId} />
          <ButtonComponent title="Fortsæt" type="primary" width="100%" onPress={fortsaet} />
        </>
      )}

      {trin === 2 && (
        <>
          <Text style={GlobalStyle.verifyTitle}>Godkend i MitID-appen</Text>
          <Text style={GlobalStyle.verifyText}>Åbn MitID-appen på din telefon og godkend login for {brugerId}.</Text>
          <ActivityIndicator size="large" color={Farver.primær} />
          <Text style={GlobalStyle.verifyNote}>Venter på godkendelse…</Text>
        </>
      )}

      {trin === 3 && (
        <>
          <Ionicons name="checkmark-circle" size={72} color={Farver.primær} />
          <Text style={GlobalStyle.verifyTitle}>Du er verificeret</Text>
          <Text style={GlobalStyle.verifyText}>Din identitet er bekræftet med MitID.</Text>
          <ButtonComponent title="Fortsæt" type="primary" width="100%" onPress={faerdig} />
        </>
      )}

      <StatusBar style="auto" />
    </View>
  );
}