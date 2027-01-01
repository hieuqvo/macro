use std::collections::HashSet;

use macro_db_migrator::MACRO_DB_MIGRATIONS;
use sqlx::PgPool;

use super::add_role_to_all_users;
use crate::user::create_user::create_user;

#[sqlx::test(migrator = "MACRO_DB_MIGRATIONS")]
async fn every_account_but_shared_mailboxes_gets_the_role_once(pool: PgPool) {
    for (email, is_agent) in [
        ("person@example.com", false),
        ("agent@example.com", true),
        ("shared@example.com", false),
    ] {
        create_user(
            &pool,
            &macro_uuid::generate_uuid_v7().to_string(),
            email,
            email,
            true,
            &format!("local-stripe-customer-{email}"),
            None,
            None,
            HashSet::new(),
            is_agent,
        )
        .await
        .unwrap();
    }

    sqlx::query!(
        "INSERT INTO promoted_shared_mailboxes (macro_id) VALUES ('macro|shared@example.com')"
    )
    .execute(&pool)
    .await
    .unwrap();

    assert_eq!(add_role_to_all_users(&pool, "corporate").await.unwrap(), 2);
    assert_eq!(add_role_to_all_users(&pool, "corporate").await.unwrap(), 0);

    let holders = sqlx::query_scalar!(
        r#"SELECT "userId" FROM "RolesOnUsers" WHERE "roleId" = 'corporate' ORDER BY "userId""#
    )
    .fetch_all(&pool)
    .await
    .unwrap();
    assert_eq!(
        holders,
        ["macro|agent@example.com", "macro|person@example.com"]
    );
}
