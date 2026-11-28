<?php

namespace App\Presentation\Repositories;

use App\Controllers\SeguimientoViajeController;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class SeguimientoViajeRepository
{
    private $controller;
    private $estadosPermitidos = ['programado', 'en_transito', 'retrasado', 'finalizado', 'cancelado'];

    public function __construct()
    {
        $this->controller = new SeguimientoViajeController();
    }

    public function listar(Request $request, Response $response)
    {
        $seguimientos = $this->controller->listarTodos();
        $response->getBody()->write(json_encode($seguimientos));
        return $response->withHeader('Content-Type', 'application/json')->withStatus(200);
    }

    public function obtener(Request $request, Response $response, $args)
    {
        $seguimiento = $this->controller->obtenerPorId($args['id']);
        if (!$seguimiento) {
            $response->getBody()->write(json_encode(['error' => 'Registro de seguimiento no encontrado']));
            return $response->withHeader('Content-Type', 'application/json')->withStatus(404);
        }

        $response->getBody()->write(json_encode($seguimiento));
        return $response->withHeader('Content-Type', 'application/json')->withStatus(200);
    }

    public function buscarViaje(Request $request, Response $response, $args)
    {
        $seguimientos = $this->controller->buscarPorViaje($args['programacion_viaje_id']);
        $response->getBody()->write(json_encode($seguimientos));
        return $response->withHeader('Content-Type', 'application/json')->withStatus(200);
    }

    public function buscarEstado(Request $request, Response $response, $args)
    {
        $seguimientos = $this->controller->buscarPorEstado($args['estado']);
        $response->getBody()->write(json_encode($seguimientos));
        return $response->withHeader('Content-Type', 'application/json')->withStatus(200);
    }

    public function crear(Request $request, Response $response)
    {
        $datos = json_decode($request->getBody()->getContents(), true);

        if (
            empty($datos['programacion_viaje_id']) || empty($datos['fecha']) ||
            empty($datos['hora']) || empty($datos['estado'])
        ) {
            $response->getBody()->write(json_encode(['error' => 'Todos los campos obligatorios deben ser enviados']));
            return $response->withHeader('Content-Type', 'application/json')->withStatus(400);
        }

        if (!in_array($datos['estado'], $this->estadosPermitidos)) {
            $response->getBody()->write(json_encode(['error' => 'Estado no válido. Use: programado, en_transito, retrasado, finalizado o cancelado']));
            return $response->withHeader('Content-Type', 'application/json')->withStatus(400);
        }

        try {
            $seguimiento = $this->controller->crear($datos);
            $response->getBody()->write(json_encode([
                'mensaje' => 'Seguimiento de viaje registrado exitosamente',
                'seguimiento' => $seguimiento
            ]));
            return $response->withHeader('Content-Type', 'application/json')->withStatus(201);
        } catch (\Exception $e) {
            $response->getBody()->write(json_encode(['error' => 'Error al registrar el seguimiento de viaje']));
            return $response->withHeader('Content-Type', 'application/json')->withStatus(400);
        }
    }

    public function actualizar(Request $request, Response $response, $args)
    {
        $datos = json_decode($request->getBody()->getContents(), true);

        if (!empty($datos['estado']) && !in_array($datos['estado'], $this->estadosPermitidos)) {
            $response->getBody()->write(json_encode(['error' => 'Estado no válido. Use: programado, en_transito, retrasado, finalizado o cancelado']));
            return $response->withHeader('Content-Type', 'application/json')->withStatus(400);
        }

        try {
            $seguimiento = $this->controller->actualizar($args['id'], $datos);
            if (!$seguimiento) {
                $response->getBody()->write(json_encode(['error' => 'Registro de seguimiento no encontrado']));
                return $response->withHeader('Content-Type', 'application/json')->withStatus(404);
            }

            $response->getBody()->write(json_encode([
                'mensaje' => 'Seguimiento de viaje actualizado exitosamente',
                'seguimiento' => $seguimiento
            ]));
            return $response->withHeader('Content-Type', 'application/json')->withStatus(200);
        } catch (\Exception $e) {
            $response->getBody()->write(json_encode(['error' => 'Error al actualizar el seguimiento de viaje']));
            return $response->withHeader('Content-Type', 'application/json')->withStatus(400);
        }
    }

    public function eliminar(Request $request, Response $response, $args)
    {
        $eliminado = $this->controller->eliminar($args['id']);
        if (!$eliminado) {
            $response->getBody()->write(json_encode(['error' => 'Registro de seguimiento no encontrado']));
            return $response->withHeader('Content-Type', 'application/json')->withStatus(404);
        }

        $response->getBody()->write(json_encode(['mensaje' => 'Seguimiento de viaje eliminado exitosamente']));
        return $response->withHeader('Content-Type', 'application/json')->withStatus(200);
    }
}