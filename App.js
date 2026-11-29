import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform, SafeAreaView,
  ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View
} from 'react-native';
import { supabase } from './supabase/client';

const LIME = '#D9FF38';
const MUTED = '#9B9BA5';

function Action({ title, onPress, secondary=false, small=false }) {
  return <TouchableOpacity onPress={onPress} style={[styles.action, secondary && styles.secondary, small && styles.smallAction]}>
    <Text style={[styles.actionText, secondary && styles.secondaryText]}>{title}</Text>
  </TouchableOpacity>;
}
function Field(props) {
  return <TextInput placeholderTextColor="#777783" style={styles.field} {...props} />;
}
function Header({ title, subtitle }) {
  return <View style={styles.header}><Text style={styles.brand}>FLEX<Text style={{color:LIME}}>.</Text></Text><Text style={styles.headerTitle}>{title}</Text>{!!subtitle && <Text style={styles.muted}>{subtitle}</Text>}</View>;
}
function Tile({ title, subtitle, icon='✦', onPress }) {
  return <TouchableOpacity onPress={onPress} style={styles.tile}><Text style={styles.tileIcon}>{icon}</Text><View style={{flex:1}}><Text style={styles.tileTitle}>{title}</Text><Text style={styles.muted}>{subtitle}</Text></View><Text style={styles.arrow}>›</Text></TouchableOpacity>;
}

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [screen, setScreen] = useState('welcome');
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [activeTab, setActiveTab] = useState('Inicio');
  const [postText, setPostText] = useState('');
  const [posts, setPosts] = useState([
    {id:'1', user:'flex_team', name:'FLEX Team', text:'Tu mundo, tu momento. Bienvenido a una nueva forma de compartir.', time:'Ahora', likes:24},
    {id:'2', user:'daily_vibes', name:'Daily Vibes', text:'Un nuevo día, nuevas oportunidades. ✨', time:'Hace 2 h', likes:12}
  ]);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({data}) => {
      if (mounted) { setSession(data.session); setLoading(false); if (data.session) setScreen('app'); }
    }).catch(() => setLoading(false));
    const {data: listener} = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (next) setScreen('app');
    });
    return () => { mounted = false; listener.subscription.unsubscribe(); };
  }, []);

  async function authenticate() {
    if (!email.trim() || password.length < 8) return Alert.alert('Revisa tus datos', 'Escribe tu correo y una contraseña de al menos 8 caracteres.');
    setLoading(true);
    let result;
    if (authMode === 'signup') {
      result = await supabase.auth.signUp({email:email.trim(), password, options:{data:{full_name:name.trim(), username:username.trim().toLowerCase()}}});
    } else {
      result = await supabase.auth.signInWithPassword({email:email.trim(), password});
    }
    setLoading(false);
    if (result.error) return Alert.alert('No se pudo continuar', result.error.message);
    if (authMode === 'signup' && !result.data.session) Alert.alert('Revisa tu correo', 'Confirma tu dirección de correo y después inicia sesión.');
    else setScreen('app');
  }

  async function savePost() {
    if (!postText.trim()) return;
    const item = {id:String(Date.now()), user:session?.user?.email?.split('@')[0] || 'tu_usuario', name:name || 'Tu perfil', text:postText.trim(), time:'Ahora', likes:0};
    setPosts([item, ...posts]); setPostText('');
    Alert.alert('Publicado en vista previa', 'Esta publicación se muestra en esta sesión. Para guardarla en línea falta configurar la tabla de publicaciones en Supabase.');
  }

  async function logout() {
    await supabase.auth.signOut();
    setScreen('welcome');
  }

  function go(tab) { setActiveTab(tab); }
  function tabContent() {
    if (activeTab === 'Inicio') return <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.welcomeCard}><Text style={styles.eyebrow}>TU MUNDO, TU MOMENTO</Text><Text style={styles.cardTitle}>Comparte lo que te mueve.</Text><Text style={styles.cardBody}>Momentos reales. Gente real. Tu espacio.</Text></View>
      <Text style={styles.sectionTitle}>Historias</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:10}}>
        {['Tu historia','Franklin','Mia','Alex','Dani'].map((x,i)=><TouchableOpacity key={x} style={styles.story} onPress={()=>Alert.alert('Historias FLEX','La publicación de historias estará disponible al conectar almacenamiento y expiración de 24 horas.')}><View style={styles.storyRing}><Text style={styles.storyEmoji}>{i===0?'+':['😎','🌴','🎧','⚡'][i-1]}</Text></View><Text style={styles.storyName}>{x}</Text></TouchableOpacity>)}
      </ScrollView>
      <Text style={styles.sectionTitle}>Para ti</Text>
      {posts.map(p=><View key={p.id} style={styles.post}><View style={styles.postTop}><View style={styles.avatar}><Text style={styles.avatarText}>{p.name.slice(0,1).toUpperCase()}</Text></View><View style={{flex:1}}><Text style={styles.postName}>{p.name}</Text><Text style={styles.postMeta}>@{p.user} · {p.time}</Text></View><Text style={{color:LIME}}>•••</Text></View><Text style={styles.postText}>{p.text}</Text><View style={styles.postActions}><Text style={styles.muted}>♡ {p.likes} Me gusta</Text><Text style={styles.muted}>◯ Comentar</Text><Text style={styles.muted}>↗ Compartir</Text></View></View>)}
    </ScrollView>;
    if (activeTab === 'Buscar') return <View style={styles.content}><Text style={styles.sectionTitle}>Descubre FLEX</Text><Field placeholder="Buscar personas y temas" /><Tile icon="⌕" title="Personas que quizá conozcas" subtitle="La búsqueda estará conectada al directorio de usuarios." onPress={()=>Alert.alert('Próximamente','Conectaremos la búsqueda de usuarios a Supabase.')}/><Tile icon="✧" title="Tendencias" subtitle="Descubre publicaciones populares" onPress={()=>Alert.alert('Próximamente','Las tendencias llegarán en una siguiente versión.')}/></View>;
    if (activeTab === 'Crear') return <View style={styles.content}><Text style={styles.sectionTitle}>Crear publicación</Text><Text style={styles.muted}>Comparte una idea o un momento con tu comunidad.</Text><Field multiline value={postText} onChangeText={setPostText} placeholder="¿Qué quieres compartir?" style={[styles.field,{height:140,textAlignVertical:'top'}]}/><Action title="Publicar" onPress={savePost}/><Tile icon="▣" title="Foto o video" subtitle="La cámara y la carga multimedia se conectarán después" onPress={()=>Alert.alert('Cámara FLEX','La cámara requiere permisos y configuración de almacenamiento.')}/></View>;
    if (activeTab === 'Chat') return <View style={styles.content}><Text style={styles.sectionTitle}>Mensajes</Text><Text style={styles.muted}>Tus conversaciones estarán aquí.</Text><Tile icon="✉" title="Todavía no hay conversaciones" subtitle="Cuando conectemos el chat podrás hablar en privado." onPress={()=>Alert.alert('Chat FLEX','El chat en tiempo real es una próxima etapa de desarrollo.')}/></View>;
    return <View style={styles.content}><View style={styles.profileHero}><View style={[styles.avatar,{width:76,height:76,borderRadius:38}]}><Text style={[styles.avatarText,{fontSize:28}]}>{(name || username || 'F').slice(0,1).toUpperCase()}</Text></View><Text style={styles.cardTitle}>{name || 'Tu perfil FLEX'}</Text><Text style={styles.muted}>@{username || session?.user?.email?.split('@')[0] || 'tu_usuario'}</Text></View><Tile icon="✎" title="Editar perfil" subtitle="Nombre, usuario y biografía" onPress={()=>setScreen('profile')}/><Tile icon="⚙" title="Configuración" subtitle="Privacidad y preferencias" onPress={()=>Alert.alert('Configuración','Aquí añadiremos controles de privacidad y cuenta.')}/><Action title="Cerrar sesión" secondary onPress={logout}/></View>;
  }

  if (loading && screen === 'welcome') return <SafeAreaView style={styles.safe}><ActivityIndicator color={LIME} style={{flex:1}}/></SafeAreaView>;

  if (screen === 'welcome') return <SafeAreaView style={styles.safe}><StatusBar barStyle="light-content"/><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}><ScrollView contentContainerStyle={styles.authWrap}><Text style={styles.brandLarge}>FLEX<Text style={{color:LIME}}>.</Text></Text><Text style={styles.tagline}>TU MUNDO, TU MOMENTO.</Text><View style={styles.hero}><Text style={styles.heroTitle}>Tu vida. Tu gente. Tu momento.</Text><Text style={styles.muted}>Conecta, comparte y exprésate a tu manera.</Text></View><Field placeholder="Correo electrónico" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address"/><Field placeholder="Contraseña (mínimo 8 caracteres)" value={password} onChangeText={setPassword} secureTextEntry/><Action title={authMode==='signup'?'Crear cuenta':'Iniciar sesión'} onPress={authenticate}/><TouchableOpacity onPress={()=>setAuthMode(authMode==='signup'?'login':'signup')}><Text style={styles.switchText}>{authMode==='signup'?'¿Ya tienes cuenta? Inicia sesión':'¿Nuevo en FLEX? Crea tu cuenta'}</Text></TouchableOpacity><Text style={styles.legal}>Al continuar aceptas los Términos de servicio y la Política de privacidad de FLEX.</Text></ScrollView></KeyboardAvoidingView></SafeAreaView>;

  if (screen === 'profile') return <SafeAreaView style={styles.safe}><View style={styles.content}><Header title="Tu perfil" subtitle="Completa cómo te verá la comunidad."/><Field placeholder="Nombre completo" value={name} onChangeText={setName}/><Field placeholder="Nombre de usuario" value={username} onChangeText={setUsername} autoCapitalize="none"/><Action title="Guardar cambios" onPress={async()=>{if(session){const {error}=await supabase.from('profiles').upsert({id:session.user.id,username:username.trim().toLowerCase(),full_name:name.trim()},{onConflict:'id'});if(error)Alert.alert('No se pudo guardar',error.message);else Alert.alert('Perfil guardado','Tus datos se guardaron en Supabase.');}setScreen('app');}}/><Action title="Volver" secondary onPress={()=>setScreen('app')}/></View></SafeAreaView>;

  return <SafeAreaView style={styles.safe}><StatusBar barStyle="light-content"/><View style={styles.appHeader}><Text style={styles.brand}>FLEX<Text style={{color:LIME}}>.</Text></Text><Text style={styles.headerAction}>✧</Text></View><View style={{flex:1}}>{tabContent()}</View><View style={styles.nav}>{['Inicio','Buscar','Crear','Chat','Perfil'].map((t,i)=><TouchableOpacity key={t} onPress={()=>go(t)} style={styles.navItem}><Text style={[styles.navIcon,activeTab===t&&styles.navActive]}>{['⌂','⌕','＋','✉','◉'][i]}</Text><Text style={[styles.navLabel,activeTab===t&&styles.navActive]}>{t}</Text></TouchableOpacity>)}</View></SafeAreaView>;
}

const styles=StyleSheet.create({
 safe:{flex:1,backgroundColor:'#0B0B0F'},authWrap:{flexGrow:1,justifyContent:'center',padding:25},brandLarge:{fontSize:62,fontWeight:'900',fontStyle:'italic',letterSpacing:-3,color:'#fff',textAlign:'center'},brand:{fontSize:27,fontWeight:'900',fontStyle:'italic',letterSpacing:-1,color:'#fff'},tagline:{color:LIME,textAlign:'center',fontSize:10,letterSpacing:3,marginBottom:34},hero:{backgroundColor:'#17171E',borderWidth:1,borderColor:'#292932',borderRadius:22,padding:22,marginBottom:18},heroTitle:{fontSize:25,fontWeight:'900',color:'#fff',marginBottom:8},field:{backgroundColor:'#191920',borderWidth:1,borderColor:'#30303A',borderRadius:14,padding:15,color:'#fff',marginTop:12,fontSize:15},action:{backgroundColor:LIME,padding:16,borderRadius:14,alignItems:'center',marginTop:14},actionText:{color:'#101014',fontWeight:'900',fontSize:15},secondary:{backgroundColor:'transparent',borderWidth:1,borderColor:LIME},secondaryText:{color:LIME},smallAction:{padding:10},switchText:{color:LIME,textAlign:'center',marginTop:22,fontWeight:'700'},legal:{color:'#686873',fontSize:10,textAlign:'center',lineHeight:16,marginTop:26},muted:{color:MUTED,fontSize:13,lineHeight:19},appHeader:{height:58,paddingHorizontal:20,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:1,borderBottomColor:'#24242C'},headerAction:{color:LIME,fontSize:24},content:{padding:18,gap:14},welcomeCard:{backgroundColor:'#191920',borderRadius:20,padding:20,borderWidth:1,borderColor:'#30303A'},eyebrow:{color:LIME,fontSize:10,fontWeight:'900',letterSpacing:2},cardTitle:{color:'#fff',fontSize:23,fontWeight:'900',marginTop:8},cardBody:{color:'#B6B6BF',marginTop:5},sectionTitle:{color:'#fff',fontSize:19,fontWeight:'900',marginTop:8},story:{alignItems:'center',width:72},storyRing:{width:58,height:58,borderRadius:29,borderWidth:2,borderColor:LIME,alignItems:'center',justifyContent:'center',backgroundColor:'#202027'},storyEmoji:{color:LIME,fontSize:24,fontWeight:'900'},storyName:{color:'#ccc',fontSize:11,marginTop:6},post:{backgroundColor:'#17171E',borderRadius:17,padding:15,borderWidth:1,borderColor:'#2A2A33',marginTop:12},postTop:{flexDirection:'row',alignItems:'center',gap:10},avatar:{width:42,height:42,borderRadius:21,backgroundColor:'#30303A',alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:LIME},avatarText:{color:LIME,fontWeight:'900',fontSize:18},postName:{color:'#fff',fontWeight:'800'},postMeta:{color:'#777783',fontSize:11,marginTop:2},postText:{color:'#E5E5E9',fontSize:14,lineHeight:21,marginTop:14},postActions:{flexDirection:'row',justifyContent:'space-between',marginTop:16},tile:{backgroundColor:'#17171E',borderRadius:15,padding:15,flexDirection:'row',alignItems:'center',gap:13,borderWidth:1,borderColor:'#2B2B34'},tileIcon:{color:LIME,fontSize:23,width:28,textAlign:'center'},tileTitle:{color:'#fff',fontWeight:'800',marginBottom:3},arrow:{color:LIME,fontSize:25},profileHero:{alignItems:'center',padding:20,gap:6},nav:{height:66,borderTopWidth:1,borderTopColor:'#282830',backgroundColor:'#101015',flexDirection:'row',justifyContent:'space-around',alignItems:'center'},navItem:{alignItems:'center',justifyContent:'center',minWidth:55},navIcon:{fontSize:21,color:'#777783'},navLabel:{fontSize:10,color:'#777783',marginTop:3},navActive:{color:LIME,fontWeight:'900'},header:{marginBottom:10},headerTitle:{color:'#fff',fontSize:24,fontWeight:'900',marginTop:12}
});
