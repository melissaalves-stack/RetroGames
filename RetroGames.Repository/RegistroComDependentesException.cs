namespace RetroGames.Repository;

public class RegistroComDependentesException(Exception causa)
    : Exception("O registro possui dependentes.", causa);
