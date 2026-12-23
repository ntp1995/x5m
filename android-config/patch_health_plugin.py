from pathlib import Path
import sys

PLUGIN_KT = Path("node_modules/capacitor-health/android/src/main/java/com/fit_up/health/capacitor/HealthPlugin.kt")
PLUGIN_MANIFEST = Path("node_modules/capacitor-health/android/src/main/AndroidManifest.xml")

if not PLUGIN_KT.exists():
    print(f"[ERROR] Not found: {PLUGIN_KT}")
    sys.exit(1)

src = PLUGIN_KT.read_text(encoding="utf-8")

if "fun queryCoachBiometrics(" in src:
    print("[OK] HealthPlugin.kt already patched with FitCoach biometrics.")
else:
    # 1. Add extra Health Connect record imports
    anchor_import = "import androidx.health.connect.client.records.TotalCaloriesBurnedRecord"
    extra_imports = anchor_import + """
import androidx.health.connect.client.records.BasalMetabolicRateRecord
import androidx.health.connect.client.records.BodyFatRecord
import androidx.health.connect.client.records.HeartRateVariabilityRmssdRecord
import androidx.health.connect.client.records.LeanBodyMassRecord
import androidx.health.connect.client.records.RestingHeartRateRecord
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.WeightRecord
import java.time.Duration"""
    assert anchor_import in src, "Import anchor not found"
    src = src.replace(anchor_import, extra_imports, 1)

    # 2. Extend CapHealthPermission enum
    anchor_enum = "READ_STEPS, READ_WORKOUTS, READ_HEART_RATE, READ_ROUTE, READ_ACTIVE_CALORIES, READ_TOTAL_CALORIES, READ_DISTANCE;"
    new_enum = "READ_STEPS, READ_WORKOUTS, READ_HEART_RATE, READ_ROUTE, READ_ACTIVE_CALORIES, READ_TOTAL_CALORIES, READ_DISTANCE, READ_WEIGHT, READ_BODY_FAT, READ_LEAN_BODY_MASS, READ_BMR, READ_SLEEP, READ_RESTING_HEART_RATE, READ_HRV;"
    assert anchor_enum in src, "Enum anchor not found"
    src = src.replace(anchor_enum, new_enum, 1)

    # 3. Extend @CapacitorPlugin permissions annotation
    anchor_perm = """        Permission(
            alias = "READ_ROUTE",
            strings = ["android.permission.health.READ_EXERCISE_ROUTE"]
        )"""
    new_perm = anchor_perm + """,
        Permission(
            alias = "READ_WEIGHT",
            strings = ["android.permission.health.READ_WEIGHT"]
        ),
        Permission(
            alias = "READ_BODY_FAT",
            strings = ["android.permission.health.READ_BODY_FAT"]
        ),
        Permission(
            alias = "READ_LEAN_BODY_MASS",
            strings = ["android.permission.health.READ_LEAN_BODY_MASS"]
        ),
        Permission(
            alias = "READ_BMR",
            strings = ["android.permission.health.READ_BASAL_METABOLIC_RATE"]
        ),
        Permission(
            alias = "READ_SLEEP",
            strings = ["android.permission.health.READ_SLEEP"]
        ),
        Permission(
            alias = "READ_RESTING_HEART_RATE",
            strings = ["android.permission.health.READ_RESTING_HEART_RATE"]
        ),
        Permission(
            alias = "READ_HRV",
            strings = ["android.permission.health.READ_HEART_RATE_VARIABILITY"]
        )"""
    assert anchor_perm in src, "Annotation permission anchor not found"
    src = src.replace(anchor_perm, new_perm, 1)

    # 4. Extend permissionMapping
    anchor_map = 'Pair(CapHealthPermission.READ_STEPS, "android.permission.health.READ_STEPS")'
    new_map = anchor_map + """,
        Pair(CapHealthPermission.READ_WEIGHT, "android.permission.health.READ_WEIGHT"),
        Pair(CapHealthPermission.READ_BODY_FAT, "android.permission.health.READ_BODY_FAT"),
        Pair(CapHealthPermission.READ_LEAN_BODY_MASS, "android.permission.health.READ_LEAN_BODY_MASS"),
        Pair(CapHealthPermission.READ_BMR, "android.permission.health.READ_BASAL_METABOLIC_RATE"),
        Pair(CapHealthPermission.READ_SLEEP, "android.permission.health.READ_SLEEP"),
        Pair(CapHealthPermission.READ_RESTING_HEART_RATE, "android.permission.health.READ_RESTING_HEART_RATE"),
        Pair(CapHealthPermission.READ_HRV, "android.permission.health.READ_HEART_RATE_VARIABILITY")"""
    assert anchor_map in src, "permissionMapping anchor not found"
    src = src.replace(anchor_map, new_map, 1)

    # 5. Add queryCoachBiometrics method right before the final closing brace
    idx = src.rfind("}")
    assert idx != -1, "Closing brace not found"
    method_kt = """
    @PluginMethod
    fun queryCoachBiometrics(call: PluginCall) {
        val startDate = call.getString("startDate")
        val endDate = call.getString("endDate")
        if (startDate == null || endDate == null) {
            call.reject("Missing startDate or endDate")
            return
        }
        val startInstant = try { Instant.parse(startDate) } catch (e: Exception) { call.reject("Invalid startDate"); return }
        val endInstant = try { Instant.parse(endDate) } catch (e: Exception) { call.reject("Invalid endDate"); return }
        val range = TimeRangeFilter.between(startInstant, endInstant)

        CoroutineScope(Dispatchers.IO).launch {
            try {
                val out = JSObject()
                val weights = JSArray()
                val bodyFats = JSArray()
                val leanMasses = JSArray()
                val bmrs = JSArray()
                val sleeps = JSArray()
                val rhrs = JSArray()
                val hrvs = JSArray()

                try {
                    if (hasPermission(CapHealthPermission.READ_WEIGHT)) {
                        val res = healthConnectClient.readRecords(ReadRecordsRequest(WeightRecord::class, timeRangeFilter = range))
                        res.records.forEach { rec ->
                            val o = JSObject()
                            o.put("timestamp", rec.time.toString())
                            o.put("kg", rec.weight.inKilograms)
                            weights.put(o)
                        }
                    }
                } catch (e: Exception) { Log.w(tag, "Weight read err: ${e.message}") }

                try {
                    if (hasPermission(CapHealthPermission.READ_BODY_FAT)) {
                        val res = healthConnectClient.readRecords(ReadRecordsRequest(BodyFatRecord::class, timeRangeFilter = range))
                        res.records.forEach { rec ->
                            val o = JSObject()
                            o.put("timestamp", rec.time.toString())
                            o.put("pct", rec.percentage.value)
                            bodyFats.put(o)
                        }
                    }
                } catch (e: Exception) { Log.w(tag, "BodyFat read err: ${e.message}") }

                try {
                    if (hasPermission(CapHealthPermission.READ_LEAN_BODY_MASS)) {
                        val res = healthConnectClient.readRecords(ReadRecordsRequest(LeanBodyMassRecord::class, timeRangeFilter = range))
                        res.records.forEach { rec ->
                            val o = JSObject()
                            o.put("timestamp", rec.time.toString())
                            o.put("kg", rec.mass.inKilograms)
                            leanMasses.put(o)
                        }
                    }
                } catch (e: Exception) { Log.w(tag, "LeanMass read err: ${e.message}") }

                try {
                    if (hasPermission(CapHealthPermission.READ_BMR)) {
                        val res = healthConnectClient.readRecords(ReadRecordsRequest(BasalMetabolicRateRecord::class, timeRangeFilter = range))
                        res.records.forEach { rec ->
                            val o = JSObject()
                            o.put("timestamp", rec.time.toString())
                            o.put("kcal", rec.basalMetabolicRate.inKilocaloriesPerDay)
                            bmrs.put(o)
                        }
                    }
                } catch (e: Exception) { Log.w(tag, "BMR read err: ${e.message}") }

                try {
                    if (hasPermission(CapHealthPermission.READ_SLEEP)) {
                        val res = healthConnectClient.readRecords(ReadRecordsRequest(SleepSessionRecord::class, timeRangeFilter = range))
                        res.records.forEach { rec ->
                            val mins = Duration.between(rec.startTime, rec.endTime).toMinutes()
                            if (mins > 0) {
                                val o = JSObject()
                                o.put("startDate", rec.startTime.toString())
                                o.put("endDate", rec.endTime.toString())
                                o.put("durationMin", mins)
                                sleeps.put(o)
                            }
                        }
                    }
                } catch (e: Exception) { Log.w(tag, "Sleep read err: ${e.message}") }

                try {
                    if (hasPermission(CapHealthPermission.READ_RESTING_HEART_RATE)) {
                        val res = healthConnectClient.readRecords(ReadRecordsRequest(RestingHeartRateRecord::class, timeRangeFilter = range))
                        res.records.forEach { rec ->
                            val o = JSObject()
                            o.put("timestamp", rec.time.toString())
                            o.put("bpm", rec.beatsPerMinute)
                            rhrs.put(o)
                        }
                    }
                } catch (e: Exception) { Log.w(tag, "RHR read err: ${e.message}") }

                try {
                    if (hasPermission(CapHealthPermission.READ_HRV)) {
                        val res = healthConnectClient.readRecords(ReadRecordsRequest(HeartRateVariabilityRmssdRecord::class, timeRangeFilter = range))
                        res.records.forEach { rec ->
                            val o = JSObject()
                            o.put("timestamp", rec.time.toString())
                            o.put("ms", rec.heartRateVariabilityMillis)
                            hrvs.put(o)
                        }
                    }
                } catch (e: Exception) { Log.w(tag, "HRV read err: ${e.message}") }

                out.put("weights", weights)
                out.put("bodyFats", bodyFats)
                out.put("leanMasses", leanMasses)
                out.put("bmrs", bmrs)
                out.put("sleeps", sleeps)
                out.put("rhrs", rhrs)
                out.put("hrvs", hrvs)
                call.resolve(out)
            } catch (e: Exception) {
                call.reject("queryCoachBiometrics failed: ${e.message}")
            }
        }
    }
"""
    src = src[:idx] + method_kt + "\n}\n"
    PLUGIN_KT.write_text(src, encoding="utf-8")
    print("[OK] Patched HealthPlugin.kt with Weight, BodyFat, LeanMass, BMR, Sleep, RHR & HRV.")

if PLUGIN_MANIFEST.exists():
    m = PLUGIN_MANIFEST.read_text(encoding="utf-8")
    extra_perms = [
        "android.permission.health.READ_WEIGHT",
        "android.permission.health.READ_BODY_FAT",
        "android.permission.health.READ_LEAN_BODY_MASS",
        "android.permission.health.READ_BASAL_METABOLIC_RATE",
        "android.permission.health.READ_SLEEP",
        "android.permission.health.READ_RESTING_HEART_RATE",
        "android.permission.health.READ_HEART_RATE_VARIABILITY",
    ]
    add_lines = [f'    <uses-permission android:name="{p}"/>' for p in extra_perms if p not in m]
    if add_lines:
        m = m.replace("</manifest>", "\n".join(add_lines) + "\n</manifest>")
        PLUGIN_MANIFEST.write_text(m, encoding="utf-8")
        print(f"[OK] Added {len(add_lines)} biometric permissions to plugin AndroidManifest.xml.")
