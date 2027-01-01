#[cfg(test)]
mod test;

/// Gives user a role
#[tracing::instrument(skip(db))]
pub async fn add_user_role(
    db: sqlx::Pool<sqlx::Postgres>,
    user_id: &str,
    role: &str,
) -> anyhow::Result<()> {
    sqlx::query!(
        r#"
        INSERT INTO "RolesOnUsers" ("userId", "roleId")
        VALUES ($1, $2)
        "#,
        user_id,
        role,
    )
    .execute(&db)
    .await?;

    Ok(())
}

/// Gives every account a role and returns how many didn't have it yet.
///
/// Promoted shared mailboxes are skipped: nobody signs in to them, so they hold
/// no roles.
#[tracing::instrument(skip(db), err)]
pub async fn add_role_to_all_users(
    db: &sqlx::Pool<sqlx::Postgres>,
    role: &str,
) -> anyhow::Result<u64> {
    let result = sqlx::query!(
        r#"
        INSERT INTO "RolesOnUsers" ("userId", "roleId")
        SELECT u.id, $1
        FROM "User" u
        WHERE NOT EXISTS (
            SELECT 1 FROM promoted_shared_mailboxes m WHERE m.macro_id = u.id
        )
        ON CONFLICT DO NOTHING
        "#,
        role,
    )
    .execute(db)
    .await?;

    Ok(result.rows_affected())
}
