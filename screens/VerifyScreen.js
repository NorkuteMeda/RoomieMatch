import { StatusBar } from 'expo-status-bar';
import { Text, ScrollView, Image, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { ref, update } from 'firebase/database';
import { signOut } from 'firebase/auth';

import ButtonComponent from '../components/ButtonComponent';
import { GlobalStyle, Farver } from '../styles/GlobalStyle';
import { auth, rtdb } from '../database/firebase';

// Der er to muligheder man kan vælge MitID eller et billede af sit pas
export default function VerifyScreen({ navigation, route }) {
  // fraOnboarding = true første gang (efter onboarding). Så går vi videre til AI-bio bagefter
  const [fraOnboarding] = useState(route.params?.fraOnboarding === true);
  const [pasFoto, setPasFoto] = useState(null);
  const [gemmer, setGemmer] = useState(false);

  // Gemmer verificeringen under users/<uid> og sender brugeren videre
  const gemVerificering = async (metode) => {
    if (gemmer) return;
    setGemmer(true);
    try {
      await update(ref(rtdb, 'users/' + auth.currentUser.uid), {
        verificering: { metode, dato: new Date().toISOString() },
      });
      if (fraOnboarding) {
        navigation.navigate('AiBio');
      } else {
        // Kom brugeren direkte hertil ved login, er der intet at gå tilbage til start forfra på menuen
        navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
      }
    } catch (e) {
      Alert.alert(e?.message || 'Noget gik galt.');
    } finally {
      setGemmer(false);
    }
  };

  // Kameraet sender billedet tilbage hertil i route.params
  useEffect(() => {
    if (route.params?.photoUri) {
      setPasFoto(route.params.photoUri);
    }
  }, [route.params?.photoUri]);

  // MitID-skærmen sender mitIdGodkendt tilbage, når "godkendelsen" er gennemført
  useEffect(() => {
    if (route.params?.mitIdGodkendt) {
      gemVerificering('MitID');
    }
  }, [route.params?.mitIdGodkendt]);

  // Man kan ikke komme videre uden at verificere sig, så log ud skal være muligt herfra
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      Alert.alert('Fejl', error.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={GlobalStyle.scrollContainer}>
      <Ionicons name="shield-checkmark-outline" size={64} color={Farver.primær} />
      <Text style={GlobalStyle.verifyTitle}>Bekræft din identitet</Text>
      <Text style={GlobalStyle.verifyText}>
        Alle på RoomieMatch er verificerede, så du ved, hvem du skal bo sammen med. Vælg én af metoderne herunder.
      </Text>

      {/* Har brugeren taget et pasbillede, vises det, så man kan sende det eller tage et nyt */}
      {pasFoto ? (
        <>
          <Image source={{ uri: pasFoto }} style={GlobalStyle.pasPreview} />
          <ButtonComponent title={gemmer ? 'Sender…' : 'Send til verificering'} type="primary" width="100%" onPress={() => gemVerificering('Pas')} />
          <ButtonComponent title="Tag et nyt billede" type="secondary" width="100%" onPress={() => navigation.navigate('Camera', { retur: 'Verify', facing: 'back' })} />
        </>
      ) : (
        <>
          <ButtonComponent title="Verificer med MitID" type="primary" width="100%" onPress={() => navigation.navigate('MitId')} />
          <ButtonComponent title="Tag billede af dit pas" type="secondary" width="100%" onPress={() => navigation.navigate('Camera', { retur: 'Verify', facing: 'back' })} />
        </>
      )}

      <Text style={GlobalStyle.verifyNote}>
        Dit pasbillede bliver ikke gemt. Vi gemmer kun, at du er verificeret.
      </Text>

      <ButtonComponent title="Log ud" type="secondary" width="100%" onPress={handleLogout} />

      <StatusBar style="auto" />
    </ScrollView>
  );
}