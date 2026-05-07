using System.ComponentModel.DataAnnotations;

namespace DTO
{
    public record UserRegisterDTO
    (
        [Required, EmailAddress(ErrorMessage = "Invalid email address")]
        string UserName,
        [Required] string Password,
        [Required, RegularExpression(@"^[a-zA-Z\u0080-\uFFFF]+$", ErrorMessage = "First name must contain letters only")]
        string FirstName,
        [Required, RegularExpression(@"^[a-zA-Z\u0080-\uFFFF]+$", ErrorMessage = "Last name must contain letters only")]
        string LastName
    );
}
