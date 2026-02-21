using System.ComponentModel.DataAnnotations;

namespace BarberStock.Models;

public class Usuario
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Username { get; set; } = string.Empty;

    [Required]
    public string PasswordHash { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Nome { get; set; } = string.Empty;

    public bool IsAdmin { get; set; } = true;

    public DateTime DataCriacao { get; set; } = DateTime.UtcNow;
}
