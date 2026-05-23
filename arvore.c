#include <stdio.h>
#include <stdlib.h>
#include "arvore.h"

/**
 * Aloca memória para um novo nó e inicializa seus ponteiros como NULL.
 * É importante frisar para os alunos o papel do malloc() e a verificação de erro.
 */
No* criarNo(int valor) {
    No* novo = (No*)malloc(sizeof(No));
    if (novo == NULL) {
        printf("Erro: Falha na alocação de memória!\n");
        exit(1);
    }
    novo->valor = valor;
    novo->esquerda = NULL;
    novo->direita = NULL;
    return novo;
}

/**
 * Insere recursivamente um valor na Árvore Binária de Busca (BST).
 * 
 * Lógica didática para explicar aos alunos:
 * 1. Base da recursão: se a raiz atual for NULL, encontramos o local de inserção.
 * 2. Se o valor for menor que o da raiz, insere recursivamente na esquerda.
 * 3. Se for maior, insere recursivamente na direita.
 * 4. Retorna a raiz modificada (o encadeamento de ponteiros ocorre no retorno).
 */
No* inserir(No* raiz, int valor) {
    // Caso base: se a subárvore estiver vazia, cria e retorna o novo nó
    if (raiz == NULL) {
        return criarNo(valor);
    }

    // Se o valor for menor, vai para a esquerda
    if (valor < raiz->valor) {
        raiz->esquerda = inserir(raiz->esquerda, valor);
    }
    // Se o valor for maior, vai para a direita
    else if (valor > raiz->valor) {
        raiz->direita = inserir(raiz->direita, valor);
    }
    // Obs: Valores iguais não são inseridos para simplificar (evita duplicatas na BST)
    
    return raiz;
}

/**
 * Busca recursiva de um valor na BST.
 * Mostra como a cada passo reduzimos o espaço de busca pela metade (complexidade O(log n)).
 */
No* buscar(No* raiz, int valor) {
    // Caso base: não encontrou (NULL) ou encontrou o nó correto
    if (raiz == NULL || raiz->valor == valor) {
        return raiz;
    }

    // Se o valor for menor, busca na subárvore esquerda
    if (valor < raiz->valor) {
        return buscar(raiz->esquerda, valor);
    }
    
    // Se o valor for maior, busca na subárvore direita
    return buscar(raiz->direita, valor);
}

/**
 * Encontra o menor nó de uma árvore (o nó mais à esquerda).
 * É utilizado no Caso 3 da remoção.
 */
No* encontrarMinimo(No* raiz) {
    No* atual = raiz;
    // Percorre até o nó mais à esquerda, que sempre contém o menor valor
    while (atual && atual->esquerda != NULL) {
        atual = atual->esquerda;
    }
    return atual;
}

/**
 * Remove recursivamente um nó com o 'valor' da BST.
 * Este é o conceito mais desafiador para os alunos! Explicar os 3 casos:
 * 
 * Caso 1: Nó folha (sem filhos) -> Apenas libera a memória e retorna NULL.
 * Caso 2: Nó com um filho -> Substitui o nó pelo seu único filho e libera a memória.
 * Caso 3: Nó com dois filhos -> Encontra o sucessor em ordem (menor valor na direita),
 *         substitui o valor do nó pelo valor do sucessor, e remove o sucessor.
 */
No* remover(No* raiz, int valor) {
    if (raiz == NULL) {
        return raiz; // Valor não encontrado, não faz nada
    }

    // 1. Navegação até encontrar o nó
    if (valor < raiz->valor) {
        raiz->esquerda = remover(raiz->esquerda, valor);
    } else if (valor > raiz->valor) {
        raiz->direita = remover(raiz->direita, valor);
    } 
    // 2. Nó encontrado! Lógica de remoção
    else {
        // Caso 1 e 2: Sem filhos ou apenas um filho
        if (raiz->esquerda == NULL) {
            No* temp = raiz->direita;
            free(raiz);
            return temp; // Retorna o filho direito (que pode ser NULL)
        } else if (raiz->direita == NULL) {
            No* temp = raiz->esquerda;
            free(raiz);
            return temp; // Retorna o filho esquerdo
        }

        // Caso 3: Dois filhos
        // Encontra o sucessor em ordem (menor valor na subárvore direita)
        No* temp = encontrarMinimo(raiz->direita);
        
        // Copia o valor do sucessor para este nó
        raiz->valor = temp->valor;
        
        // Remove o sucessor (que agora é uma duplicata na subárvore direita)
        raiz->direita = remover(raiz->direita, temp->valor);
    }
    return raiz;
}

/**
 * Percurso Pré-Ordem (Pre-order): Raiz -> Esquerda -> Direita
 */
void exibirPreOrdem(No* raiz) {
    if (raiz != NULL) {
        printf("%d ", raiz->valor);
        exibirPreOrdem(raiz->esquerda);
        exibirPreOrdem(raiz->direita);
    }
}

/**
 * Percurso Em-Ordem (In-order): Esquerda -> Raiz -> Direita
 * Nota didática: em uma BST, o percurso em-ordem sempre exibe os valores ordenados!
 */
void exibirEmOrdem(No* raiz) {
    if (raiz != NULL) {
        exibirEmOrdem(raiz->esquerda);
        printf("%d ", raiz->valor);
        exibirEmOrdem(raiz->direita);
    }
}

/**
 * Percurso Pós-Ordem (Post-order): Esquerda -> Direita -> Raiz
 */
void exibirPosOrdem(No* raiz) {
    if (raiz != NULL) {
        exibirPosOrdem(raiz->esquerda);
        exibirPosOrdem(raiz->direita);
        printf("%d ", raiz->valor);
    }
}

/**
 * Libera recursivamente a memória de todos os nós (percurso Pós-Ordem inverso).
 */
void liberarArvore(No* raiz) {
    if (raiz != NULL) {
        liberarArvore(raiz->esquerda);
        liberarArvore(raiz->direita);
        free(raiz);
    }
}

/**
 * Conta recursivamente o total de nós na árvore.
 */
int contarNos(No* raiz) {
    if (raiz == NULL) return 0;
    return 1 + contarNos(raiz->esquerda) + contarNos(raiz->direita);
}

/**
 * Retorna a altura da árvore.
 * Altura é o maior caminho da raiz até uma folha.
 */
int obterAltura(No* raiz) {
    if (raiz == NULL) return -1; // Árvore vazia tem altura -1 (ou 0 dependendo da literatura)
    
    int altEsq = obterAltura(raiz->esquerda);
    int altDir = obterAltura(raiz->direita);
    
    return (altEsq > altDir ? altEsq : altDir) + 1;
}
