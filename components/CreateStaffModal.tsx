import { useEffect, useState } from "react"
import { ActivityIndicator, Pressable, Text, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { createStaff } from "@/api/admin"
import { ApiError, friendlyError } from "@/api/client"
import type { AdminUser } from "@/api/types"
import AuthField from "@/components/AuthField"
import ModalShell from "@/components/ModalShell"
import PressableScale from "@/components/PressableScale"

const NAME_MAX = 80
const PASSWORD_MAX = 128
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const PASSWORD_RULES: { label: string; test: (value: string) => boolean }[] = [
  { label: "Mínimo 8 caracteres", test: (v) => v.length >= 8 },
  { label: "Una mayúscula", test: (v) => /[A-Z]/.test(v) },
  { label: "Una minúscula", test: (v) => /[a-z]/.test(v) },
  { label: "Un número", test: (v) => /\d/.test(v) },
]

export default function CreateStaffModal({
  visible,
  onClose,
  onCreated,
  onUnauthorized,
}: {
  visible: boolean
  onClose: () => void
  onCreated: (user: AdminUser) => void
  onUnauthorized: () => void
}) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!visible) return
    setName("")
    setEmail("")
    setPassword("")
    setSubmitted(false)
    setError("")
  }, [visible])

  const trimmedName = name.trim()
  const trimmedEmail = email.trim()
  const nameError = trimmedName === "" ? "Escribí un nombre." : trimmedName.length > NAME_MAX ? `Máximo ${NAME_MAX} caracteres.` : ""
  const emailError = EMAIL_PATTERN.test(trimmedEmail) ? "" : "Escribí un email válido."
  const passwordOk = PASSWORD_RULES.every((rule) => rule.test(password)) && password.length <= PASSWORD_MAX
  const valid = !nameError && !emailError && passwordOk

  const submit = async () => {
    setSubmitted(true)
    if (!valid || saving) return
    setSaving(true)
    setError("")
    try {
      const user = await createStaff({ name: trimmedName, email: trimmedEmail, password })
      onCreated(user)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized()
        return
      }
      setError(friendlyError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <ModalShell
      visible={visible}
      onClose={() => (saving ? undefined : onClose())}
      title="Crear cuenta de staff"
      subtitle="La cuenta va a poder entrar al backoffice con este email y contraseña. Pasale los datos por un canal seguro."
      maxWidth={420}
    >
      <View style={{ gap: 14 }}>
        <View>
          <AuthField
            label="Nombre"
            value={name}
            onChangeText={setName}
            placeholder="Nombre y apellido"
            maxLength={NAME_MAX + 20}
            error={submitted && !!nameError}
            editable={!saving}
          />
          {submitted && nameError ? <Text style={{ color: "#FF7F72", fontSize: 12, marginTop: 5 }}>{nameError}</Text> : null}
        </View>
        <View>
          <AuthField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="nombre@discordia.com"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            error={submitted && !!emailError}
            editable={!saving}
          />
          {submitted && emailError ? <Text style={{ color: "#FF7F72", fontSize: 12, marginTop: 5 }}>{emailError}</Text> : null}
        </View>
        <View>
          <AuthField
            label="Contraseña inicial"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={PASSWORD_MAX}
            error={submitted && !passwordOk}
            editable={!saving}
            onSubmitEditing={submit}
          />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
            {PASSWORD_RULES.map((rule) => {
              const ok = rule.test(password)
              return (
                <View key={rule.label} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <Ionicons
                    name={ok ? "checkmark-circle" : "ellipse-outline"}
                    size={13}
                    color={ok ? "#37D6C0" : submitted ? "#FF7F72" : "#8DA8AC"}
                  />
                  <Text style={{ color: ok ? "#C9DADB" : "#8DA8AC", fontSize: 12 }}>{rule.label}</Text>
                </View>
              )
            })}
          </View>
        </View>
      </View>

      {error ? (
        <Text accessibilityRole="alert" style={{ color: "#FF7F72", fontSize: 12.5, marginTop: 14 }}>
          {error}
        </Text>
      ) : null}

      <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
        <Pressable
          onPress={onClose}
          disabled={saving}
          style={{ paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.06)" }}
        >
          <Text style={{ color: "#8DA8AC", fontWeight: "700", fontSize: 13 }}>Cancelar</Text>
        </Pressable>
        <PressableScale
          onPress={submit}
          disabled={saving}
          accessibilityLabel="Crear cuenta de staff"
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingHorizontal: 14,
            paddingVertical: 9,
            borderRadius: 10,
            backgroundColor: "#37D6C0",
            opacity: saving ? 0.7 : 1,
          }}
        >
          {saving ? <ActivityIndicator size="small" color="#04211D" /> : null}
          <Text style={{ color: "#04211D", fontWeight: "800", fontSize: 13 }}>{saving ? "Creando..." : "Crear cuenta"}</Text>
        </PressableScale>
      </View>
    </ModalShell>
  )
}
