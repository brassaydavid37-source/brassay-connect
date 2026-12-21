import "react-native-url-polyfill/auto";
import "expo-sqlite/localStorage/install";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform, SafeAreaView,
  ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View
} from "react-native";
import { createClient, Session, User } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey, {
      auth: { storage: localStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false }
    })
  : null;

type Listing = {
  id: string; name: string; category: string; city: string; country: string;
  description: string; listing_type: "business" | "service" | "professional";
};
type Screen = "discover" | "account" | "add";
type Role = "customer" | "business_owner" | "independent_worker";

const COLORS = { ink: "#101713", muted: "#68736c", lime: "#c7f36b", paper: "#f5f7f2", white: "#ffffff", line: "#e3e8df", green: "#31543b" };

function Action({ label, onPress, secondary = false, disabled = false }: {
  label: string; onPress: () => void; secondary?: boolean; disabled?: boolean
}) {
  return <TouchableOpacity disabled={disabled} onPress={onPress} style={[styles.action, secondary && styles.actionSecondary, disabled && { opacity: 0.5 }]}>
    <Text style={[styles.actionText, secondary && styles.actionTextSecondary]}>{label}</Text>
  </TouchableOpacity>;
}

function Field({ label, value, onChangeText, placeholder, secureTextEntry, multiline, keyboardType }: any) {
  return <View style={styles.field}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <TextInput
      value={value} onChangeText={onChangeText} placeholder={placeholder}
      placeholderTextColor="#9aa39b" secureTextEntry={secureTextEntry}
      multiline={multiline} keyboardType={keyboardType}
      autoCapitalize={keyboardType === "email-address" ? "none" : "sentences"}
      style={[styles.input, multiline && styles.multiline]}
    />
  </View>;
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [screen, setScreen] = useState<Screen>("discover");
  const [listings, setListings] = useState<Listing[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<Role>("customer");
  const [notice, setNotice] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [description, setDescription] = useState("");
  const [listingType, setListingType] = useState<Listing["listing_type"]>("business");

  const user: User | null = session?.user ?? null;

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    void loadListings();
    return () => listener.subscription.unsubscribe();
  }, []);

  async function loadListings() {
    if (!supabase) { setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase.from("listings")
      .select("id,name,category,city,country,description,listing_type")
      .eq("status", "approved").order("created_at", { ascending: false }).limit(100);
    if (error) setNotice("Directory could not load. Check your connection and try again.");
    else setListings((data ?? []) as Listing[]);
    setLoading(false);
  }

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return listings;
    return listings.filter(item => [item.name, item.category, item.city, item.country, item.description].join(" ").toLowerCase().includes(term));
  }, [listings, query]);

  async function authenticate() {
    if (!supabase) { setNotice("Connect the BRASSAY CONNECT Supabase URL and publishable key in mobile/.env first."); return; }
    if (!email.trim() || password.length < 6) { setNotice("Enter a valid email and a password with at least 6 characters."); return; }
    setBusy(true); setNotice("");
    try {
      if (authMode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(), password,
          options: { data: { full_name: fullName.trim(), account_role: role } }
        });
        if (error) throw error;
        if (data.session) setNotice("Your account is ready. Welcome to BRASSAY CONNECT!");
        else setNotice("Account created. Check your email to confirm your address, then sign in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        setNotice("You are signed in.");
      }
    } catch (error: any) { setNotice(error?.message ?? "Sign-in failed. Please try again."); }
    finally { setBusy(false); }
  }

  async function resetPassword() {
    if (!supabase || !email.trim()) { setNotice("Enter your email address first."); return; }
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    setNotice(error ? error.message : "If the email is registered, a password-reset message has been sent.");
    setBusy(false);
  }

  async function submitListing() {
    if (!supabase || !user) { setNotice("Sign in before submitting a listing."); return; }
    if (name.trim().length < 2 || category.trim().length < 2 || !city.trim() || country.trim().length < 2 || description.trim().length < 10) {
      setNotice("Complete every field. Description must contain at least 10 characters."); return;
    }
    setBusy(true); setNotice("");
    const { error } = await supabase.from("listings").insert({
      owner_id: user.id, name: name.trim(), category: category.trim(),
      city: city.trim(), country: country.trim(), description: description.trim(),
      listing_type: listingType, status: "pending"
    });
    setBusy(false);
    if (error) setNotice(error.message);
    else {
      setNotice("Your listing has been submitted for review. It will appear after approval.");
      setName(""); setCategory(""); setCity(""); setCountry(""); setDescription("");
      setScreen("account");
    }
  }

  async function signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setNotice(error.message);
    else { setNotice("You have signed out."); setScreen("discover"); }
  }

  function roleButton(value: Role, label: string) {
    return <TouchableOpacity onPress={() => setRole(value)} style={[styles.choice, role === value && styles.choiceSelected]}>
      <Text style={[styles.choiceText, role === value && styles.choiceTextSelected]}>{label}</Text>
    </TouchableOpacity>;
  }

  return <SafeAreaView style={styles.safe}>
    <StatusBar barStyle="light-content" backgroundColor={COLORS.ink} />
    <View style={styles.header}>
      <View style={styles.brandMark}><Text style={styles.brandMarkText}>B</Text></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.brand}>BRASSAY <Text style={{ color: COLORS.lime }}>CONNECT</Text></Text>
        <Text style={styles.tagline}>LOCAL ROOTS. GLOBAL REACH.</Text>
      </View>
      <View style={styles.onlineDot} />
    </View>

    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {notice ? <TouchableOpacity onPress={() => setNotice("")} style={styles.notice}><Text style={styles.noticeText}>{notice}</Text></TouchableOpacity> : null}

        {screen === "discover" && <>
          <View style={styles.hero}>
            <Text style={styles.eyebrow}>THE WORLD, CONNECTED</Text>
            <Text style={styles.heroTitle}>Find what you need.{"\n"}<Text style={{ color: COLORS.lime }}>Anywhere.</Text></Text>
            <Text style={styles.heroCopy}>Discover businesses, services and skilled professionals across cities and countries.</Text>
            <View style={styles.searchBox}><Text style={styles.searchIcon}>⌕</Text><TextInput value={query} onChangeText={setQuery} placeholder="Search name, service, city or country" placeholderTextColor="#89938b" style={styles.searchInput} returnKeyType="search" /></View>
          </View>
          <View style={styles.sectionRow}><Text style={styles.sectionTitle}>Explore the directory</Text><TouchableOpacity onPress={loadListings}><Text style={styles.refresh}>Refresh</Text></TouchableOpacity></View>
          <Text style={styles.resultCount}>{filtered.length} approved {filtered.length === 1 ? "listing" : "listings"}</Text>
          {loading ? <ActivityIndicator color={COLORS.green} style={{ marginTop: 28 }} /> :
            filtered.length ? filtered.map(item => <View key={item.id} style={styles.listingCard}>
              <View style={styles.cardTop}><Text style={styles.cardType}>{item.listing_type.toUpperCase()}</Text><Text style={styles.cardCategory}>{item.category}</Text></View>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardDescription}>{item.description}</Text>
              <Text style={styles.location}>⌖ {item.city}, {item.country}</Text>
            </View>) :
            <View style={styles.empty}><Text style={styles.emptyTitle}>No listings found yet</Text><Text style={styles.emptyCopy}>Try a different search. Approved listings from around the world will appear here.</Text></View>}
        </>}

        {screen === "account" && <>
          <Text style={styles.eyebrowDark}>YOUR BRASSAY ACCOUNT</Text>
          <Text style={styles.pageTitle}>{user ? "Your account." : "Join the network."}</Text>
          {user ? <>
            <View style={styles.accountCard}><Text style={styles.accountLabel}>SIGNED IN AS</Text><Text style={styles.accountEmail}>{user.email}</Text><Text style={styles.accountHint}>Your account is securely managed by Supabase.</Text></View>
            <Action label="Add a business or service listing" onPress={() => setScreen("add")} />
            <Action label="Sign out" secondary onPress={signOut} />
          </> : <>
            <Text style={styles.bodyCopy}>{authMode === "signup" ? "Create an account to list a business, offer a service or discover opportunities." : "Sign in to manage your BRASSAY CONNECT account."}</Text>
            <View style={styles.switchRow}>
              <TouchableOpacity onPress={() => { setAuthMode("signin"); setNotice(""); }}><Text style={[styles.switchText, authMode === "signin" && styles.switchActive]}>Sign in</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => { setAuthMode("signup"); setNotice(""); }}><Text style={[styles.switchText, authMode === "signup" && styles.switchActive]}>Create account</Text></TouchableOpacity>
            </View>
            {authMode === "signup" && <>
              <Text style={styles.fieldLabel}>I am joining as</Text>
              <View style={styles.choiceWrap}>{roleButton("customer","Customer")}{roleButton("business_owner","Business owner")}{roleButton("independent_worker","Independent worker")}</View>
              <Field label="Full name" value={fullName} onChangeText={setFullName} placeholder="Your full name" />
            </>}
            <Field label="Email address" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" />
            <Field label="Password" value={password} onChangeText={setPassword} placeholder="At least 6 characters" secureTextEntry />
            <Action label={busy ? "Please wait..." : authMode === "signup" ? "Create account" : "Sign in"} onPress={authenticate} disabled={busy} />
            {authMode === "signin" && <Action label="Forgot password?" onPress={resetPassword} secondary disabled={busy} />}
            {!supabase && <Text style={styles.warning}>Supabase is not configured. Add the two EXPO_PUBLIC variables to mobile/.env.</Text>}
          </>}
        </>}

        {screen === "add" && <>
          <Text style={styles.eyebrowDark}>GROW YOUR REACH</Text>
          <Text style={styles.pageTitle}>Add a listing.</Text>
          <Text style={styles.bodyCopy}>Your listing is reviewed before it becomes visible to everyone.</Text>
          <Text style={styles.fieldLabel}>Listing type</Text>
          <View style={styles.choiceWrap}>
            {(["business","service","professional"] as const).map(value => <TouchableOpacity key={value} onPress={() => setListingType(value)} style={[styles.choice, listingType === value && styles.choiceSelected]}><Text style={[styles.choiceText, listingType === value && styles.choiceTextSelected]}>{value === "business" ? "Business" : value === "service" ? "Service" : "Professional"}</Text></TouchableOpacity>)}
          </View>
          <Field label="Listing name" value={name} onChangeText={setName} placeholder="Business or service name" />
          <Field label="Category" value={category} onChangeText={setCategory} placeholder="e.g. Catering, Design, Repairs" />
          <Field label="City" value={city} onChangeText={setCity} placeholder="City" />
          <Field label="Country" value={country} onChangeText={setCountry} placeholder="Country" />
          <Field label="Description" value={description} onChangeText={setDescription} placeholder="Describe what you offer" multiline />
          <Action label={busy ? "Submitting..." : "Submit for review"} onPress={submitListing} disabled={busy} />
          <Action label="Cancel" onPress={() => setScreen("account")} secondary />
        </>}
      </ScrollView>
    </KeyboardAvoidingView>

    <View style={styles.tabBar}>
      <TouchableOpacity style={styles.tab} onPress={() => setScreen("discover")}><Text style={[styles.tabIcon, screen === "discover" && styles.tabActive]}>⌕</Text><Text style={[styles.tabLabel, screen === "discover" && styles.tabActive]}>Discover</Text></TouchableOpacity>
      <TouchableOpacity style={styles.tab} onPress={() => setScreen("add")}><Text style={[styles.tabIcon, screen === "add" && styles.tabActive]}>＋</Text><Text style={[styles.tabLabel, screen === "add" && styles.tabActive]}>Add listing</Text></TouchableOpacity>
      <TouchableOpacity style={styles.tab} onPress={() => setScreen("account")}><Text style={[styles.tabIcon, screen === "account" && styles.tabActive]}>◎</Text><Text style={[styles.tabLabel, screen === "account" && styles.tabActive]}>Account</Text></TouchableOpacity>
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  header: { backgroundColor: COLORS.ink, paddingHorizontal: 20, paddingVertical: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  brandMark: { width: 40, height: 40, borderRadius: 14, borderWidth: 1, borderColor: COLORS.lime, alignItems: "center", justifyContent: "center" },
  brandMarkText: { color: COLORS.lime, fontSize: 22, fontWeight: "800" },
  brand: { color: COLORS.white, fontWeight: "800", fontSize: 15, letterSpacing: 1 },
  tagline: { color: "#aab4ab", fontSize: 8, letterSpacing: 1.5, marginTop: 3 },
  onlineDot: { width: 8, height: 8, borderRadius: 8, backgroundColor: COLORS.lime },
  content: { padding: 20, paddingBottom: 36 },
  hero: { backgroundColor: COLORS.ink, marginHorizontal: -20, marginTop: -20, padding: 24, paddingTop: 28, paddingBottom: 26, borderBottomLeftRadius: 26, borderBottomRightRadius: 26 },
  eyebrow: { color: COLORS.lime, fontSize: 10, fontWeight: "800", letterSpacing: 2 },
  heroTitle: { color: COLORS.white, fontSize: 34, lineHeight: 39, fontWeight: "800", marginTop: 14 },
  heroCopy: { color: "#c4cdc5", fontSize: 14, lineHeight: 21, marginTop: 12, maxWidth: 320 },
  searchBox: { backgroundColor: COLORS.white, borderRadius: 13, paddingHorizontal: 13, marginTop: 22, minHeight: 50, flexDirection: "row", alignItems: "center" },
  searchIcon: { fontSize: 25, color: COLORS.green, marginRight: 8 },
  searchInput: { flex: 1, color: COLORS.ink, fontSize: 13, paddingVertical: 12 },
  sectionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 25 },
  sectionTitle: { color: COLORS.ink, fontSize: 19, fontWeight: "800" },
  refresh: { color: COLORS.green, fontSize: 13, fontWeight: "700" },
  resultCount: { color: COLORS.muted, fontSize: 12, marginTop: 5, marginBottom: 12 },
  listingCard: { backgroundColor: COLORS.white, borderRadius: 17, padding: 17, marginBottom: 12, borderWidth: 1, borderColor: COLORS.line },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  cardType: { color: COLORS.green, fontSize: 9, fontWeight: "900", letterSpacing: 1 },
  cardCategory: { color: COLORS.muted, fontSize: 11 },
  cardTitle: { color: COLORS.ink, fontSize: 18, fontWeight: "800" },
  cardDescription: { color: COLORS.muted, fontSize: 13, lineHeight: 19, marginTop: 7 },
  location: { color: COLORS.green, fontSize: 12, fontWeight: "700", marginTop: 13 },
  empty: { padding: 25, backgroundColor: COLORS.white, borderRadius: 17, alignItems: "center", marginTop: 8 },
  emptyTitle: { color: COLORS.ink, fontSize: 17, fontWeight: "800" },
  emptyCopy: { color: COLORS.muted, textAlign: "center", fontSize: 13, lineHeight: 19, marginTop: 8 },
  eyebrowDark: { color: COLORS.green, fontSize: 10, fontWeight: "900", letterSpacing: 2, marginTop: 12 },
  pageTitle: { color: COLORS.ink, fontSize: 32, fontWeight: "800", marginTop: 10, marginBottom: 8 },
  bodyCopy: { color: COLORS.muted, fontSize: 14, lineHeight: 21, marginBottom: 18 },
  switchRow: { flexDirection: "row", gap: 24, borderBottomWidth: 1, borderBottomColor: COLORS.line, marginBottom: 20 },
  switchText: { color: COLORS.muted, paddingBottom: 12, fontWeight: "700" },
  switchActive: { color: COLORS.green, borderBottomWidth: 2, borderBottomColor: COLORS.lime },
  field: { marginBottom: 15 },
  fieldLabel: { color: COLORS.ink, fontSize: 12, fontWeight: "800", marginBottom: 7 },
  input: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.line, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, color: COLORS.ink, fontSize: 14 },
  multiline: { minHeight: 100, textAlignVertical: "top" },
  choiceWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 17, marginTop: 8 },
  choice: { borderWidth: 1, borderColor: COLORS.line, borderRadius: 20, paddingVertical: 9, paddingHorizontal: 12, backgroundColor: COLORS.white },
  choiceSelected: { backgroundColor: COLORS.ink, borderColor: COLORS.ink },
  choiceText: { color: COLORS.muted, fontSize: 11, fontWeight: "700" },
  choiceTextSelected: { color: COLORS.lime },
  action: { backgroundColor: COLORS.ink, borderRadius: 13, paddingVertical: 15, alignItems: "center", marginTop: 8 },
  actionSecondary: { backgroundColor: "transparent", borderWidth: 1, borderColor: COLORS.line },
  actionText: { color: COLORS.white, fontSize: 14, fontWeight: "800" },
  actionTextSecondary: { color: COLORS.ink },
  accountCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 18, borderWidth: 1, borderColor: COLORS.line, marginVertical: 15 },
  accountLabel: { color: COLORS.green, fontSize: 9, fontWeight: "900", letterSpacing: 1.5 },
  accountEmail: { color: COLORS.ink, fontSize: 16, fontWeight: "800", marginTop: 8 },
  accountHint: { color: COLORS.muted, fontSize: 12, marginTop: 8 },
  warning: { color: "#9b5c12", fontSize: 12, lineHeight: 18, marginTop: 16 },
  notice: { backgroundColor: "#eaf2df", borderRadius: 12, padding: 12, marginBottom: 14 },
  noticeText: { color: COLORS.green, fontSize: 12, lineHeight: 18 },
  tabBar: { flexDirection: "row", backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.line, paddingTop: 9, paddingBottom: Platform.OS === "ios" ? 18 : 10 },
  tab: { flex: 1, alignItems: "center", gap: 2 },
  tabIcon: { color: COLORS.muted, fontSize: 22, lineHeight: 25 },
  tabLabel: { color: COLORS.muted, fontSize: 10, fontWeight: "700" },
  tabActive: { color: COLORS.green, fontWeight: "900" }
});