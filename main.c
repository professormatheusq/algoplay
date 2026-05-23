#include <stdio.h>
#include <stdlib.h>
#include "arvore.h"

// Função auxiliar para limpar o buffer do teclado
void limparBuffer() {
    int c;
    while ((c = getchar()) != '\n' && c != EOF);
}

void desenharMenu() {
    printf("\n=========================================\n");
    printf("   SIMULADOR DE ARVORE BINARIA EM C\n");
    printf("=========================================\n");
    printf(" 1. Inserir valor (BST)\n");
    printf(" 2. Buscar valor\n");
    printf(" 3. Remover valor\n");
    printf(" 4. Mostrar Percursos (Pre, Em, Pos-Ordem)\n");
    printf(" 5. Ver Estatisticas (Altura e Qtd de Nos)\n");
    printf(" 6. Sair\n");
    printf("=========================================\n");
    printf("Escolha uma opcao: ");
}

int main() {
    No* raiz = NULL;
    int opcao, valor;
    No* buscaResultado = NULL;

    do {
        desenharMenu();
        if (scanf("%d", &opcao) != 1) {
            printf("\nOpcao invalida! Digite um numero.\n");
            limparBuffer();
            opcao = -1;
            continue;
        }

        switch (opcao) {
            case 1:
                printf("Digite o valor inteiro a ser inserido: ");
                if (scanf("%d", &valor) == 1) {
                    raiz = inserir(raiz, valor);
                    printf("Valor %d inserido com sucesso!\n", valor);
                } else {
                    printf("Valor invalido!\n");
                    limparBuffer();
                }
                break;

            case 2:
                printf("Digite o valor a ser buscado: ");
                if (scanf("%d", &valor) == 1) {
                    buscaResultado = buscar(raiz, valor);
                    if (buscaResultado != NULL) {
                        printf("Sucesso: O valor %d FOI ENCONTRADO na arvore!\n", valor);
                        printf("Endereço de memoria do no: %p\n", (void*)buscaResultado);
                        printf("Filho Esquerdo: %s, Filho Direito: %s\n", 
                               (buscaResultado->esquerda ? "Existe" : "NULL"),
                               (buscaResultado->direita ? "Existe" : "NULL"));
                    } else {
                        printf("Aviso: O valor %d NAO existe na arvore.\n", valor);
                    }
                } else {
                    printf("Valor invalido!\n");
                    limparBuffer();
                }
                break;

            case 3:
                printf("Digite o valor a ser removido: ");
                if (scanf("%d", &valor) == 1) {
                    // Verifica primeiro se existe para dar um feedback melhor
                    if (buscar(raiz, valor) != NULL) {
                        raiz = remover(raiz, valor);
                        printf("Valor %d removido com sucesso!\n", valor);
                    } else {
                        printf("Aviso: O valor %d nao foi encontrado para remocao.\n", valor);
                    }
                } else {
                    printf("Valor invalido!\n");
                    limparBuffer();
                }
                break;

            case 4:
                if (raiz == NULL) {
                    printf("A arvore esta vazia!\n");
                } else {
                    printf("\n--- PERCURSOS ---");
                    printf("\nPre-Ordem (Raiz-Esq-Dir): ");
                    exibirPreOrdem(raiz);
                    
                    printf("\nEm-Ordem  (Esq-Raiz-Dir): ");
                    exibirEmOrdem(raiz);
                    printf("  <- (Valores ordenados!)");
                    
                    printf("\nPos-Ordem (Esq-Dir-Raiz): ");
                    exibirPosOrdem(raiz);
                    printf("\n-----------------\n");
                }
                break;

            case 5:
                printf("\n--- ESTATISTICAS ---");
                printf("\nTotal de Nos: %d", contarNos(raiz));
                printf("\nAltura da Arvore: %d (Raiz tem nivel 0)", obterAltura(raiz));
                printf("\n---------------------\n");
                break;

            case 6:
                printf("Liberando memoria e finalizando o programa...\n");
                liberarArvore(raiz);
                raiz = NULL;
                printf("Ate a proxima aula!\n");
                break;

            default:
                if (opcao != -1) {
                    printf("Opcao invalida! Tente novamente.\n");
                }
                break;
        }
    } while (opcao != 6);

    return 0;
}
