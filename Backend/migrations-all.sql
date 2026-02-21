IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260219011617_InitialCreate'
)
BEGIN
    CREATE TABLE [Clientes] (
        [Id] int NOT NULL IDENTITY,
        [Nome] nvarchar(100) NOT NULL,
        [Telefone] nvarchar(20) NOT NULL,
        [Email] nvarchar(200) NULL,
        [DataCadastro] datetime2 NOT NULL,
        CONSTRAINT [PK_Clientes] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260219011617_InitialCreate'
)
BEGIN
    CREATE TABLE [Produtos] (
        [Id] int NOT NULL IDENTITY,
        [Nome] nvarchar(100) NOT NULL,
        [Categoria] nvarchar(50) NOT NULL,
        [QuantidadeEstoque] int NOT NULL,
        [Preco] decimal(10,2) NOT NULL,
        [DataCadastro] datetime2 NOT NULL,
        [DataAtualizacao] datetime2 NULL,
        CONSTRAINT [PK_Produtos] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260219011617_InitialCreate'
)
BEGIN
    CREATE TABLE [Usuarios] (
        [Id] int NOT NULL IDENTITY,
        [Username] nvarchar(100) NOT NULL,
        [PasswordHash] nvarchar(max) NOT NULL,
        [Nome] nvarchar(100) NOT NULL,
        [IsAdmin] bit NOT NULL,
        [DataCriacao] datetime2 NOT NULL,
        CONSTRAINT [PK_Usuarios] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260219011617_InitialCreate'
)
BEGIN
    CREATE TABLE [Agendamentos] (
        [Id] int NOT NULL IDENTITY,
        [ClienteId] int NULL,
        [NomeCliente] nvarchar(100) NULL,
        [TelefoneCliente] nvarchar(20) NULL,
        [DataHora] datetime2 NOT NULL,
        [Servico] nvarchar(50) NOT NULL,
        [Valor] decimal(10,2) NOT NULL,
        [Status] nvarchar(20) NOT NULL,
        [Observacoes] nvarchar(500) NULL,
        [DataCriacao] datetime2 NOT NULL,
        CONSTRAINT [PK_Agendamentos] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Agendamentos_Clientes_ClienteId] FOREIGN KEY ([ClienteId]) REFERENCES [Clientes] ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260219011617_InitialCreate'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'DataCriacao', N'IsAdmin', N'Nome', N'PasswordHash', N'Username') AND [object_id] = OBJECT_ID(N'[Usuarios]'))
        SET IDENTITY_INSERT [Usuarios] ON;
    EXEC(N'INSERT INTO [Usuarios] ([Id], [DataCriacao], [IsAdmin], [Nome], [PasswordHash], [Username])
    VALUES (1, ''2026-02-19T01:16:16.0635022Z'', CAST(1 AS bit), N''Administrador'', N''$2a$11$XrjWxXBXTuQw6K0P3HS4wuqg/FLH6iVNRsuygugE.z6RRvgwJC5rC'', N''admin'')');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'DataCriacao', N'IsAdmin', N'Nome', N'PasswordHash', N'Username') AND [object_id] = OBJECT_ID(N'[Usuarios]'))
        SET IDENTITY_INSERT [Usuarios] OFF;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260219011617_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Agendamentos_ClienteId] ON [Agendamentos] ([ClienteId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260219011617_InitialCreate'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20260219011617_InitialCreate', N'8.0.0');
END;
GO

COMMIT;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260220200905_UpdateAdminPassword'
)
BEGIN
    EXEC(N'UPDATE [Usuarios] SET [DataCriacao] = ''2026-02-20T00:00:00.0000000Z'', [PasswordHash] = N''$2a$11$U5jK4L8W0q6h3kzLIh7FhOB0VfqYRjspHrMYSgLSra0Fxver76RD6''
    WHERE [Id] = 1;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260220200905_UpdateAdminPassword'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20260220200905_UpdateAdminPassword', N'8.0.0');
END;
GO

COMMIT;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260220203954_UpdateAdminPasswordToAdmin'
)
BEGIN
    EXEC(N'UPDATE [Usuarios] SET [PasswordHash] = N''$2a$11$8gg6.tRjas97b/hiag6S3O.Vc2urIOZIDM92WUoKM/M68Y6Lg8uXi''
    WHERE [Id] = 1;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260220203954_UpdateAdminPasswordToAdmin'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20260220203954_UpdateAdminPasswordToAdmin', N'8.0.0');
END;
GO

COMMIT;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260220204412_UpdateAdminToAdminPassword'
)
BEGIN
    EXEC(N'UPDATE [Usuarios] SET [PasswordHash] = N''$2a$11$pZOvfOE/xfmPiR33PSl/guLFGBHIHJJRnY2EXNFmuuD3QsrC9GOk.''
    WHERE [Id] = 1;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260220204412_UpdateAdminToAdminPassword'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20260220204412_UpdateAdminToAdminPassword', N'8.0.0');
END;
GO

COMMIT;
GO

