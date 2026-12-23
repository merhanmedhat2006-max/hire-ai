# Hire AI — Backend (FastAPI)

منصة لإعداد مواصفات موظفي الذكاء الاصطناعي وإدارة حالتهم داخل مساحة عمل مشتركة. تشغيل المهام تجريبي ولا يتصل بحسابات خارجية.

---

## 1. الفكرة التقنية باختصار

1. صاحب الشركة يسجّل حساب / يسجّل دخول عبر **JWT Authentication**.
2. يكتب وصف الموظف المطلوب باللغة العربية.
3. الوصف يُرسل إلى **Google Gemini** مع system prompt مخصص
   (`prompts/create_employee.txt`) يحوّله إلى JSON منظم يطابق `EmployeeSpec`.
4. الـ JSON الناتج يُتحقق منه (validation) عبر Pydantic، ثم يُحفظ في
   **SQLite** أو **PostgreSQL** كموظف بحالة `pending`.
5. عند استدعاء `hire`، يتم بناء وتشغيل **LangGraph agent** مبدئي خاص بهذا
   الموظف، وتتغير حالته إلى `hired`.
6. كل عملية مهمة (إنشاء/توظيف/حذف/تغيير حالة) تُسجَّل تلقائيًا في
   **سجل الأنشطة (Activity Logs)**، ويمكن متابعة كل شيء من خلال
   **لوحة تحكم (Dashboard Stats)**.

---

## 2. هيكل المشروع

```
backend/
├── main.py                     # نقطة تشغيل التطبيق (FastAPI app + lifespan)
├── database/
│   ├── __init__.py
│   └── session.py               # engine, SessionLocal, Base, get_db()
├── models/
│   ├── __init__.py
│   ├── employee.py              # SQLAlchemy ORM model: Employee, EmployeeStatus
│   ├── user.py                  # ORM model: User (Authentication)
│   ├── activity_log.py          # ORM model: ActivityLog, ActivityAction
│   └── user_settings.py         # ORM model: UserSettings
├── schemas/
│   ├── __init__.py
│   ├── employee.py              # Pydantic schemas: Request/Response/EmployeeSpec
│   ├── auth.py                  # Register/Login/Token/User schemas
│   ├── activity.py              # Activity log schemas (paginated)
│   ├── settings.py              # User settings schemas
│   └── stats.py                 # Dashboard stats schema
├── crud/
│   ├── __init__.py
│   ├── user.py                  # استعلامات مباشرة على جدول users
│   ├── activity_log.py          # استعلامات مباشرة على جدول activity_logs
│   ├── user_settings.py         # استعلامات مباشرة على جدول user_settings
│   └── employee.py              # استعلامات تجميعية (aggregate) للقراءة فقط، تُستخدم في stats
├── api/
│   ├── __init__.py
│   ├── deps.py                   # get_current_user (JWT Bearer dependency)
│   └── v1/
│       ├── __init__.py          # يجمّع كل الـ routers في api_v1_router
│       ├── auth.py              # /auth/register /auth/login /auth/me
│       ├── employees.py         # كل الـ endpoints الخاصة بالموظفين
│       ├── stats.py             # /stats/dashboard
│       ├── activity.py          # /activity
│       └── settings.py          # /settings
├── services/
│   ├── __init__.py
│   ├── gemini_service.py        # التواصل مع Gemini API وتحويل الوصف لـ JSON
│   ├── employee_service.py      # منطق العمل الكامل (CRUD + orchestration + activity logging)
│   ├── auth_service.py          # تسجيل/دخول/إصدار JWT
│   ├── activity_service.py      # تسجيل واستعلام سجل الأنشطة
│   ├── settings_service.py      # إدارة إعدادات المستخدم
│   └── stats_service.py         # بناء إحصائيات لوحة التحكم
├── agents/
│   ├── __init__.py
│   └── langgraph_service.py     # create_agent / hire_agent / run_agent (نسخة أولية)
├── prompts/
│   └── create_employee.txt      # الـ system prompt المستخدم مع Gemini
├── config/
│   ├── __init__.py
│   └── settings.py              # قراءة إعدادات .env عبر pydantic-settings (بدون أي defaults خاطئة)
├── utils/
│   ├── __init__.py
│   ├── logger.py                # إعداد Logging موحّد
│   ├── exceptions.py            # استثناءات مخصصة (HireAIException وأبناؤها)
│   ├── error_handlers.py        # تحويل الاستثناءات لردود JSON منظمة
│   └── security.py              # تشفير كلمات المرور (bcrypt) + JWT (إنشاء/فك تشفير)
├── requirements.txt
├── .env                          # (غير موجود في Git) — القيم الفعلية
├── .env.example
├── .gitignore
└── README.md
```

**لماذا هذا الترتيب بالذات؟**

- `api/` لا تحتوي على أي منطق عمل — فقط استقبال/إرجاع + التحقق من هوية المستخدم
  عبر `api/deps.py`. المنطق الحقيقي في `services/`.
- `services/` لا تعرف شيئًا عن FastAPI أو HTTP — بترمي `HireAIException` فقط،
  و`utils/error_handlers.py` هي المسؤولة عن تحويلها لـ HTTP response. هذا
  يسمح باستخدام نفس الـ services لاحقًا من الـ Worker/Scheduler بدون أي تعديل.
- `crud/` طبقة استعلامات مباشرة على قاعدة البيانات للكيانات الجديدة (Users،
  ActivityLog، UserSettings) بدون أي منطق عمل بداخلها — الاستعلامات
  الخاصة بـ `employee_service.py` الأصلية تُركت كما هي حفاظًا على استقرارها،
  وأي استعلام تجميعي جديد يخصها (للـ Dashboard) أُضيف في `crud/employee.py`
  كطبقة قراءة فقط مستقلة.
- `agents/` منفصلة عن `services/` لأنها ستكبر بشكل مستقل (عُقد، حالات، أدوات
  متعددة) ولها منطق مختلف تمامًا عن الـ CRUD العادي.

---

## 3. التشغيل محليًا

راجع [دليل التشغيل](../README.md) لإعداد SQLite أو PostgreSQL وتشغيل الخادم والواجهة.

الجداول (`employees`, `users`, `activity_logs`, `user_settings`) تُنشأ
تلقائيًا عند أول تشغيل (عبر `Base.metadata.create_all` في `main.py`). هذا
مناسب للتطوير السريع؛ في الإنتاج يُفضّل استخدام Alembic.

> **ملاحظة مهمة:** التطبيق يقرأ الإعدادات حصريًا من ملف `.env` (وليس
> `.env.example`) عبر `pydantic-settings`. لا توجد أي قيم افتراضية لـ
> `DATABASE_URL` أو `JWT_SECRET_KEY` مكتوبة داخل الكود — لو الملف `.env`
> غير موجود أو ناقص، التطبيق يرفض الإقلاع برسالة خطأ واضحة بدل ما يشتغل
> بإعدادات خاطئة بصمت.

### ج) التوثيق التفاعلي

بعد التشغيل:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

---

## 4. الـ API Endpoints

### Authentication (`/api/v1/auth`)

| Method | Path | محمي بـ JWT؟ | الوصف |
|---|---|---|---|
| POST | `/auth/register` | لا | إنشاء حساب جديد، يرجع JWT مباشرة |
| POST | `/auth/login` | لا | تسجيل الدخول، يرجع JWT |
| GET  | `/auth/me` | نعم | بيانات المستخدم الحالي |

### Employees (`/api/v1/employees`) — كل الـ endpoints محمية بـ JWT

| Method | Path | الوصف |
|---|---|---|
| POST | `/employees/{id}/run` | اختبار مسار LangGraph محليًا للموظف النشط |
| POST | `/employees/create` | إنشاء موظف جديد من وصف عربي (يستدعي Gemini) |
| POST | `/employees/hire` | توظيف (تفعيل) موظف موجود مسبقًا |
| GET  | `/employees` | عرض كل الموظفين (مع pagination عبر `skip`/`limit`) |
| GET  | `/employees/{id}` | عرض تفاصيل موظف معين |
| PATCH | `/employees/{id}/status` | تحديث حالة الموظف: `pending`/`hired`/`paused`/`archived` |
| DELETE | `/employees/{id}` | حذف موظف |

### Dashboard, Activity & Settings — كل الـ endpoints محمية بـ JWT

| Method | Path | الوصف |
|---|---|---|
| GET | `/stats/dashboard` | إحصائيات لوحة التحكم (عدد الموظفين، حسب الحالة، إجمالي المهام، آخر الموظفين) |
| GET | `/activity` | سجل الأنشطة (paginated، من الأحدث للأقدم) |
| GET | `/settings` | إعدادات المستخدم الحالي |
| PUT | `/settings` | تحديث إعدادات المستخدم الحالي (partial update) |

### مثال: تسجيل حساب وتسجيل دخول

```bash
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"full_name":"Ahmed","email":"ahmed@example.com","password":"SecurePass123"}'

# الرد يحتوي على access_token — استخدمه في هيدر Authorization لكل الطلبات المحمية:
# Authorization: Bearer <access_token>
```

### مثال: إنشاء موظف

```bash
curl -X POST http://localhost:8000/api/v1/employees/create \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "عايز موظف سوشيال ميديا لشركة ملابس، ينزل بوست يوميًا الساعة 10 صباحًا، يرد على التعليقات، يرسل تقريرًا يوميًا، ولا ينشر أي إعلان مهم إلا بعد موافقتي."
  }'
```

### مثال: توظيف الموظف

```bash
curl -X POST http://localhost:8000/api/v1/employees/hire \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{ "employee_id": "<uuid-من-الرد-السابق>" }'
```

### مثال: تحديث حالة موظف

```bash
curl -X PATCH http://localhost:8000/api/v1/employees/<employee_id>/status \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{ "status": "paused" }'
```

---

## 5. ردود الأخطاء الموحّدة

كل الأخطاء (سواء من validation أو من منطق العمل) تُرجع بنفس الشكل:

```json
{ "success": false, "error": "رسالة الخطأ بالعربي" }
```

ولو كان خطأ validation، تتضمن أيضًا مفتاح `details` بتفاصيل الحقول.

---

## 6. خطة التوسع القادمة (خارج نطاق هذه النسخة)

- استبدال العقدة الواحدة في `agents/langgraph_service.py` بعُقد متعددة
  (تخطيط → تنفيذ tool → مراجعة موافقة → تسجيل نشاط).
- إضافة جدول `tasks` مستقل وربطه بالـ Scheduler/Worker (حاليًا "إجمالي
  المهام" في الـ Dashboard هو مجموع `daily_tasks` + `weekly_tasks` لكل
  الموظفين، لعدم وجود كيان Task مستقل بعد).
- إضافة Alembic لإدارة الـ migrations بدل `create_all()`.
- ربط كل موظف بشركة (multi-tenancy) بدل نطاق مستخدم واحد مشترك.
- إضافة اختبارات (pytest) لكل service وendpoint.
- إضافة Refresh Tokens وآلية تسجيل خروج (Token blacklist/rotation).
