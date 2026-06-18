package com.example.demo.dtos;

public class RegisterRequest {
    private String nom;
    private String prenom;
    private String email;
    private String motDePasse;
    private String telephone;
    private String role; // valeur en String, ex: "DONATEUR"
    private String ville;

    public RegisterRequest() {}

    public String getNom()           { return nom; }
    public void setNom(String nom)   { this.nom = nom; }

    public String getPrenom()              { return prenom; }
    public void setPrenom(String prenom)   { this.prenom = prenom; }

    public String getEmail()               { return email; }
    public void setEmail(String email)     { this.email = email; }

    public String getMotDePasse()                    { return motDePasse; }
    public void setMotDePasse(String motDePasse)     { this.motDePasse = motDePasse; }

    public String getTelephone()                 { return telephone; }
    public void setTelephone(String telephone)   { this.telephone = telephone; }

    public String getRole()              { return role; }
    public void setRole(String role)     { this.role = role; }

    public String getVille()             { return ville; }
    public void setVille(String ville)   { this.ville = ville; }
}
