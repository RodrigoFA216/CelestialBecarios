import { redirect } from "next/navigation";
import { loginAction } from "@/lib/actions";
import { getSessionUser } from "@/lib/auth";
import { getLoginUsers } from "@/lib/data";

export default async function LoginPage({ searchParams }) {
  const sessionUser = await getSessionUser();

  if (sessionUser) {
    redirect(sessionUser.role === "admin" ? "/admin/ranking" : "/intern/ranking");
  }

  const users = await getLoginUsers();
  const error = searchParams?.error;

  return (
    <main className="loginShell">
      <section className="loginHero">
        <div className="loginBrand">
          <p className="eyebrow">Celestial Becarios</p>
          <h1>Accede a la plataforma de seguimiento y operaciones.</h1>
          <p className="muted">
            Inicia sesion para entrar a tu dashboard y navegar por ranking, horario, tasks e historico.
          </p>
        </div>

        <div className="panel loginPanel">
          <p className="eyebrow">Iniciar Sesion</p>
          <h2>Celestial Becarios</h2>
          <form action={loginAction} className="formGrid">
            <div className="field full">
              <label htmlFor="username">Usuario</label>
              <input id="username" name="username" placeholder="tania.becerra" required />
            </div>
            <div className="field full">
              <label htmlFor="password">Contrasena</label>
              <input id="password" name="password" type="password" placeholder="Ingresa tu contrasena" required />
            </div>
            {error ? <div className="emptyState full">Usuario o contrasena incorrectos.</div> : null}
            <div className="field full">
              <button type="submit">Entrar</button>
            </div>
          </form>
        </div>
      </section>

      <section className="panel loginUsersPanel">
        <div className="sectionHeader">
          <div>
            <p className="eyebrow">Usuarios Disponibles</p>
            <h3>Accesos habilitados</h3>
          </div>
        </div>
        <div className="loginList">
          {users.map((user) => (
            <div className="loginItem" key={user.id}>
              <div>
                <strong>{user.name}</strong>
                <div className="muted">
                  {user.role === "admin" ? "Usuario: admin" : `Usuario: ${user.username}`}
                </div>
              </div>
              <span className="tag">{user.role === "admin" ? "Administrador" : "Becario"}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
