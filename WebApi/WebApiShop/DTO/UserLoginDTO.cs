using System.ComponentModel.DataAnnotations;

namespace DTO
{
    public record UserLoginDTO
    (
        [Required, EmailAddress(ErrorMessage = "Invalid email address")]
        string UserName,
        [Required] string Password
    );
}
