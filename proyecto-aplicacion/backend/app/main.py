import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.database.db import Base, engine, SessionLocal
from app.models.models import Rol, Permiso, Usuario
from app.routers import auth, usuarios
from app.services.auth import hash_password

app = FastAPI(title="IncognitoTech API")
origins = [origin.strip().rstrip("/") for origin in os.getenv(
    "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
).split(",") if origin.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins,
                   allow_methods=["*"], allow_headers=["*"])
app.include_router(auth.r); app.include_router(usuarios.r); app.include_router(usuarios.roles_r)

@app.get("/health", tags=["health"])
def health():
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))
    return {"status": "ok"}

@app.on_event("startup")
def seed():
    Base.metadata.create_all(engine)
    db = SessionLocal()
    try:
        permission_names = ("usuarios.gestionar", "productos.gestionar", "pedidos.gestionar",
                            "tienda.comprar", "pedidos.consultar")
        permissions = {}
        for name in permission_names:
            permission = db.query(Permiso).filter_by(nombre=name).first()
            if not permission:
                permission = Permiso(nombre=name)
                db.add(permission)
            permissions[name] = permission
        db.flush()

        role_permissions = {
            "Administrador": list(permissions.values()),
            "Empleado": [permissions["productos.gestionar"], permissions["pedidos.gestionar"]],
            "Cliente": [permissions["tienda.comprar"], permissions["pedidos.consultar"]],
        }
        roles = {}
        for name, assigned_permissions in role_permissions.items():
            role = db.query(Rol).filter_by(nombre=name).first()
            if not role:
                role = Rol(nombre=name)
                db.add(role)
            role.permisos = assigned_permissions
            roles[name] = role
        db.flush()

        admin_email = os.getenv("ADMIN_EMAIL")
        admin_password = os.getenv("ADMIN_PASSWORD")
        if admin_email and admin_password and not db.query(Usuario).filter_by(email=admin_email).first():
            db.add(Usuario(nombre="Admin", apellido="Sistema", tipo_documento="CC", numero_documento="100000",
                           direccion="Sede principal", telefono="3000000000", email=admin_email,
                           password_hash=hash_password(admin_password), rol_id=roles["Administrador"].id))
        db.commit()
    finally:
        db.close()
