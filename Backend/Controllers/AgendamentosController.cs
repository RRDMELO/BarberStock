using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BarberStock.Data;
using BarberStock.Models;
using Microsoft.AspNetCore.Authorization;

namespace BarberStock.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AgendamentosController : ControllerBase
{
    private readonly AppDbContext _context;

    public AgendamentosController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/Agendamentos
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Agendamento>>> GetAgendamentos()
    {
        return await _context.Agendamentos
            .OrderByDescending(a => a.DataHora)
            .ToListAsync();
    }

    // GET: api/Agendamentos/5
    [HttpGet("{id}")]
    public async Task<ActionResult<Agendamento>> GetAgendamento(int id)
    {
        var agendamento = await _context.Agendamentos
            .FirstOrDefaultAsync(a => a.Id == id);

        if (agendamento == null)
        {
            return NotFound();
        }

        return agendamento;
    }

    // GET: api/Agendamentos/data/2026-01-18
    [HttpGet("data/{data}")]
    public async Task<ActionResult<IEnumerable<Agendamento>>> GetAgendamentosPorData(DateTime data)
    {
        var inicio = data.Date;
        var fim = inicio.AddDays(1);

        return await _context.Agendamentos
            .Where(a => a.DataHora >= inicio && a.DataHora < fim)
            .OrderBy(a => a.DataHora)
            .ToListAsync();
    }

    // GET: api/Agendamentos/periodo
    [HttpGet("periodo")]
    public async Task<ActionResult<IEnumerable<Agendamento>>> GetAgendamentosPorPeriodo(
        [FromQuery] DateTime dataInicio, 
        [FromQuery] DateTime dataFim)
    {
        return await _context.Agendamentos
            .Where(a => a.DataHora >= dataInicio && a.DataHora <= dataFim)
            .OrderBy(a => a.DataHora)
            .ToListAsync();
    }

    // POST: api/Agendamentos
    [HttpPost]
    public async Task<ActionResult<Agendamento>> PostAgendamento(Agendamento agendamento)
    {
        agendamento.DataCriacao = DateTime.UtcNow;
        _context.Agendamentos.Add(agendamento);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAgendamento), new { id = agendamento.Id }, agendamento);
    }

    // PUT: api/Agendamentos/5
    [HttpPut("{id}")]
    public async Task<IActionResult> PutAgendamento(int id, Agendamento agendamento)
    {
        if (id != agendamento.Id)
        {
            return BadRequest();
        }

        _context.Entry(agendamento).State = EntityState.Modified;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!AgendamentoExists(id))
            {
                return NotFound();
            }
            throw;
        }

        return NoContent();
    }

    // PATCH: api/Agendamentos/5/status
    [HttpPatch("{id}/status")]
    public async Task<IActionResult> AtualizarStatus(int id, [FromBody] string status)
    {
        var agendamento = await _context.Agendamentos.FindAsync(id);
        if (agendamento == null)
        {
            return NotFound();
        }

        agendamento.Status = status;
        await _context.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/Agendamentos/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteAgendamento(int id)
    {
        var agendamento = await _context.Agendamentos.FindAsync(id);
        if (agendamento == null)
        {
            return NotFound();
        }

        _context.Agendamentos.Remove(agendamento);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private bool AgendamentoExists(int id)
    {
        return _context.Agendamentos.Any(e => e.Id == id);
    }
}
