import { getSupabase } from "./supabase";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone_number: string;
  student_id: string;
  role: "Student" | "Admin" | "Moderator";
  status: "Active" | "Banned";
  created_at?: string;
  avatar_url?: string;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value?: string | null): boolean {
  return Boolean(value && UUID_REGEX.test(value.trim()));
}

export function generateStudentId(): string {
  const randomNum = Math.floor(100000 + Math.random() * 900000);
  return `JM-${randomNum}`;
}

// In-flight promise cache and memory cache for request deduplication
const profilePromises = new Map<string, Promise<UserProfile | null>>();
const profileMemoryCache = new Map<string, { data: UserProfile | null; timestamp: number }>();
const CACHE_TTL_MS = 10000; // 10 seconds cache for single user profile

export function invalidateProfileCache(userId?: string) {
  if (userId) {
    profileMemoryCache.delete(userId);
    profilePromises.delete(userId);
  } else {
    profileMemoryCache.clear();
    profilePromises.delete("");
  }
}

export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  if (!isValidUuid(userId)) return null;
  const now = Date.now();
  const cached = profileMemoryCache.get(userId);
  if (cached && (now - cached.timestamp) < CACHE_TTL_MS) {
    return cached.data;
  }

  if (profilePromises.has(userId)) {
    return profilePromises.get(userId)!;
  }

  const promise = (async () => {
    try {
      const supabase = getSupabase();
      if (!supabase) return null;

      const { data, error } = await supabase
        .from("profiles")
        .select("id, email, full_name, phone_number, student_id, role, status, avatar_url, created_at, updated_at")
        .eq("id", userId)
        .maybeSingle();

      if (error || !data) return null;

      const profile: UserProfile = {
        id: data.id,
        email: data.email || "",
        full_name: data.full_name || (data as any).name || "শিক্ষার্থী",
        phone_number: data.phone_number || (data as any).phone || "",
        student_id: data.student_id || (data as any).studentId || `JM-${data.id.substring(0, 6)}`,
        role: data.role || "Student",
        status: data.status === "Banned" || data.status === "banned" ? "Banned" : "Active",
        created_at: data.created_at || new Date().toISOString(),
        avatar_url: (data as any).avatar_url || "",
      };

      profileMemoryCache.set(userId, { data: profile, timestamp: Date.now() });
      return profile;
    } catch (err) {
      console.error("Error fetching user profile from Supabase:", err);
      return null;
    } finally {
      profilePromises.delete(userId);
    }
  })();

  profilePromises.set(userId, promise);
  return promise;
}

export async function upsertUserProfile(profile: UserProfile): Promise<boolean> {
  try {
    if (!isValidUuid(profile.id)) return false;
    const supabase = getSupabase();
    if (!supabase) return false;

    // Check if profile already exists in DB to NEVER overwrite or change existing student_id
    let finalStudentId = profile.student_id;
    if (!finalStudentId) {
      try {
        const { data: exData } = await supabase
          .from("profiles")
          .select("student_id")
          .eq("id", profile.id)
          .maybeSingle();
        if (exData?.student_id) {
          finalStudentId = exData.student_id;
        } else {
          finalStudentId = generateStudentId();
        }
      } catch (e) {
        finalStudentId = generateStudentId();
      }
    }

    const payload: Record<string, any> = {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      phone_number: profile.phone_number,
      student_id: finalStudentId,
      role: profile.role || "Student",
      status: profile.status || "Active",
      created_at: profile.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const safeAvatar = String(profile.avatar_url || "").trim();
    if (/^https?:\/\//i.test(safeAvatar)) {
      payload.avatar_url = safeAvatar;
    }

    const { error } = await supabase.from("profiles").upsert(payload, { onConflict: "id" });
    if (error) {
      console.warn("Supabase profile upsert warning:", error.message);
      return false;
    }
    profile.student_id = finalStudentId;
    profileMemoryCache.set(profile.id, { data: profile, timestamp: Date.now() });
    return true;
  } catch (err) {
    console.error("Error upserting user profile:", err);
    return false;
  }
}

export async function fetchAllProfilesFromDb(): Promise<UserProfile[]> {
  try {
    const supabase = getSupabase();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("profiles")
      .select("id, email, full_name, phone_number, student_id, role, status, avatar_url, created_at, updated_at")
      .order("created_at", { ascending: false });

    if (error || !data) {
      console.warn("Unable to fetch profiles from Supabase:", error?.message);
      return [];
    }

    return data.map((item: any) => ({
      id: String(item.id),
      email: String(item.email || ""),
      full_name: String(item.full_name || item.name || "অজ্ঞাত শিক্ষার্থী"),
      phone_number: String(item.phone_number || item.phone || "—"),
      student_id: String(item.student_id || item.studentId || `JM-${String(item.id).substring(0, 6)}`),
      role: (item.role as any) || "Student",
      status: item.status === "Banned" || item.status === "banned" ? "Banned" : "Active",
      created_at: item.created_at ? new Date(item.created_at).toLocaleDateString("bn-BD", { timeZone: "Asia/Dhaka" }) : "সাম্প্রতিক",
      avatar_url: item.avatar_url || "",
    }));
  } catch (err) {
    console.error("Error fetching all profiles:", err);
    return [];
  }
}

export async function updateUserStatusInDb(userId: string, newStatus: "Active" | "Banned"): Promise<boolean> {
  try {
    if (!isValidUuid(userId)) return false;
    const supabase = getSupabase();
    if (!supabase) return false;

    const { error } = await supabase
      .from("profiles")
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", userId);

    if (error) {
      console.warn("Supabase update user status warning:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Error updating user status in DB:", err);
    return false;
  }
}

export async function deleteUserProfileFromDb(userId: string): Promise<boolean> {
  try {
    if (!isValidUuid(userId)) return false;
    const supabase = getSupabase();
    if (!supabase) return false;

    const { error } = await supabase
      .from("profiles")
      .delete()
      .eq("id", userId);

    if (error) {
      console.warn("Supabase delete profile warning:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Error deleting user profile from DB:", err);
    return false;
  }
}
