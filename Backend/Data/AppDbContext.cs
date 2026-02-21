using Microsoft.EntityFrameworkCore;
using BarberStock.Models;

namespace BarberStock.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Produto> Produtos { get; set; }
    public DbSet<Cliente> Clientes { get; set; }
    public DbSet<Agendamento> Agendamentos { get; set; }
    public DbSet<Usuario> Usuarios { get; set; }
    public DbSet<Caixa> Caixas { get; set; }
    public DbSet<Venda> Vendas { get; set; }
    public DbSet<ItemVenda> ItensVenda { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Seed de usuário padrão (senha: admin)
        modelBuilder.Entity<Usuario>().HasData(
            new Usuario
            {
                Id = 1,
                Username = "admin",
                Nome = "Administrador",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin"),
                IsAdmin = true,
                DataCriacao = new DateTime(2026, 2, 20, 0, 0, 0, DateTimeKind.Utc)
            }
        );
    }
}
